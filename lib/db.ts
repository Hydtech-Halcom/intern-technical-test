import "server-only";
import { randomUUID } from "node:crypto";
import type { Task, TaskStatus } from "./types";

// ponytail: store in-memory supaya starter bisa langsung jalan tanpa setup DB.
// Upgrade: pindah ke SQLite/Prisma saat butuh persistence antar restart.
type UserRow = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

// Global supaya data tidak reset setiap kali modul di-reload oleh dev server.
const g = globalThis as unknown as { __db?: { users: UserRow[]; tasks: Task[] } };
const db = (g.__db ??= { users: [], tasks: [] });

export async function initDb(): Promise<void> {
  if (db.users.length > 0) return;
  const { hashPassword } = await import("./password");

  const userA: UserRow = {
    id: "user-a",
    name: "Andi Saputra",
    email: "andi@demo.test",
    passwordHash: hashPassword("rahasia123"),
  };
  const userB: UserRow = {
    id: "user-b",
    name: "Bunga Lestari",
    email: "bunga@demo.test",
    passwordHash: hashPassword("rahasia456"),
  };

  db.users.push(userA, userB);
  db.tasks.push(
    { id: "task-a1", userId: "user-a", title: "Reset password akun klien", description: "reset password klien", status: "TODO", createdAt: new Date().toISOString() },
    { id: "task-a2", userId: "user-a", title: "Follow up demo network", description: "follow up demo network", status: "IN_PROGRESS", createdAt: new Date().toISOString() },
    { id: "task-a3", userId: "user-a", title: "Kirim invoice bulanan", description: "kirim invoice bulanan", status: "DONE", createdAt: new Date().toISOString() },
    { id: "task-b1", userId: "user-b", title: "Siapkan proposal network upgrade", description: "siapkan proposal network upgrade", status: "TODO", createdAt: new Date().toISOString() },
    { id: "task-b2", userId: "user-b", title: "Telepon vendor", description: "telepon vendor", status: "IN_PROGRESS", createdAt: new Date().toISOString() },
  );
}

// ---------- users ----------

export async function getUserByEmail(email: string): Promise<UserRow | undefined> {
  return db.users.find((u) => u.email === email.toLowerCase());
}

export async function getUserById(id: string): Promise<UserRow | undefined> {
  return db.users.find((u) => u.id === id);
}

// ---------- tasks (semua query UDAH dibatasi userId) ----------

export async function listTasksByUser(
  userId: string,
  filter: { q?: string; status?: TaskStatus } = {},
): Promise<Task[]> {
  const q = filter.q?.trim().toLowerCase();
  return db.tasks.filter(
    (t) =>
      t.userId === userId &&
      (!filter.status || t.status === filter.status) &&
      (!q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)),
  );
}

export async function getTaskById(userId: string, taskId: string): Promise<Task | undefined> {
  return db.tasks.find((t) => t.id === taskId && t.userId === userId);
}

export async function createTask(
  userId: string,
  input: { title: string; description: string },
): Promise<Task> {
  const task: Task = {
    id: randomUUID(),
    userId,
    title: input.title,
    description: input.description,
    status: "TODO",
    createdAt: new Date().toISOString(),
  };
  db.tasks.push(task);
  return task;
}

// ponytail: sengaja HANYA by id (tanpa userId). Ini bagian bug yang harus
// ditemukan peserta; tambahkan parameter userId saat mengerjakan Task 1.
export async function updateTask(
  taskId: string,
  patch: { title?: string; description?: string; status?: TaskStatus },
): Promise<Task | undefined> {
  const task = db.tasks.find((t) => t.id === taskId);
  if (!task) return undefined;
  Object.assign(task, patch);
  return task;
}

export async function deleteTask(taskId: string): Promise<boolean> {
  const idx = db.tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) return false;
  db.tasks.splice(idx, 1);
  return true;
}

export async function markTasksDone(userId: string, taskIds: string[]): Promise<number> {
  let updated = 0;
  for (const task of db.tasks) {
    if (task.userId === userId && taskIds.includes(task.id) && task.status !== "DONE") {
      task.status = "DONE";
      updated++;
    }
  }
  return updated;
}
