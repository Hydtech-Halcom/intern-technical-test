import "server-only";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { Task, TaskStatus } from "./types";

// ponytail: SQLite builtin Node (node:sqlite), tanpa dependency dan tanpa setup.
// Upgrade: ganti ke better-sqlite3/Prisma kalau butuh migrasi atau Postgres.
const DB_FILE = process.env.DB_FILE ?? "dev.db";

type UserRow = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

// Global supaya koneksi tidak dobel saat dev server me-reload modul.
const g = globalThis as unknown as { __sqlite?: DatabaseSync };
const sqlite = (g.__sqlite ??= new DatabaseSync(DB_FILE));

sqlite.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS tasks_user ON tasks(userId);
`);

function rowToTask(row: Record<string, unknown>): Task {
  return {
    id: String(row.id),
    userId: String(row.userId),
    title: String(row.title),
    description: String(row.description),
    status: String(row.status) as TaskStatus,
    createdAt: String(row.createdAt),
  };
}

function rowToUser(row: Record<string, unknown>): UserRow {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.passwordHash),
  };
}

export async function initDb(): Promise<void> {
  const count = sqlite.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (count.n > 0) return;
  const { hashPassword } = await import("./password");
  const now = new Date().toISOString();

  const insertUser = sqlite.prepare(
    "INSERT INTO users (id, name, email, passwordHash) VALUES (?, ?, ?, ?)",
  );
  insertUser.run("user-a", "Andi Saputra", "andi@demo.test", hashPassword("rahasia123"));
  insertUser.run("user-b", "Bunga Lestari", "bunga@demo.test", hashPassword("rahasia456"));

  const insertTask = sqlite.prepare(
    "INSERT INTO tasks (id, userId, title, description, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const seed: Array<[string, string, string, string, TaskStatus]> = [
    ["task-a1", "user-a", "Reset password akun klien", "reset password klien", "TODO"],
    ["task-a2", "user-a", "Follow up demo network", "follow up demo network", "IN_PROGRESS"],
    ["task-a3", "user-a", "Kirim invoice bulanan", "kirim invoice bulanan", "DONE"],
    ["task-b1", "user-b", "Siapkan proposal network upgrade", "siapkan proposal network upgrade", "TODO"],
    ["task-b2", "user-b", "Telepon vendor", "telepon vendor", "IN_PROGRESS"],
  ];
  for (const [id, userId, title, description, status] of seed) {
    insertTask.run(id, userId, title, description, status, now);
  }
}

// ---------- users ----------

export async function getUserByEmail(email: string): Promise<UserRow | undefined> {
  const row = sqlite.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
  return row ? rowToUser(row as Record<string, unknown>) : undefined;
}

export async function getUserById(id: string): Promise<UserRow | undefined> {
  const row = sqlite.prepare("SELECT * FROM users WHERE id = ?").get(id);
  return row ? rowToUser(row as Record<string, unknown>) : undefined;
}

// ---------- tasks ----------

export async function listTasksByUser(
  userId: string,
  filter: { q?: string; status?: TaskStatus } = {},
): Promise<Task[]> {
  const q = filter.q?.trim().toLowerCase();
  let sql = "SELECT * FROM tasks WHERE userId = ?";
  const params: string[] = [userId];
  if (filter.status) {
    sql += " AND status = ?";
    params.push(filter.status);
  }
  if (q) {
    sql += " AND (lower(title) LIKE ? OR lower(description) LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY createdAt";
  return (sqlite.prepare(sql).all(...params) as Record<string, unknown>[]).map(rowToTask);
}

export async function getTaskById(userId: string, taskId: string): Promise<Task | undefined> {
  const row = sqlite.prepare("SELECT * FROM tasks WHERE id = ? AND userId = ?").get(taskId, userId);
  return row ? rowToTask(row as Record<string, unknown>) : undefined;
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
  sqlite
    .prepare(
      "INSERT INTO tasks (id, userId, title, description, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(task.id, task.userId, task.title, task.description, task.status, task.createdAt);
  return task;
}

// ponytail: sengaja HANYA by id (tanpa userId). Ini bagian bug yang harus
// ditemukan peserta; tambahkan parameter userId saat mengerjakan Task 1.
export async function updateTask(
  taskId: string,
  patch: { title?: string; description?: string; status?: TaskStatus },
): Promise<Task | undefined> {
  const row = sqlite.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId);
  if (!row) return undefined;
  const current = rowToTask(row as Record<string, unknown>);
  const next = { ...current, ...patch };
  sqlite
    .prepare("UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?")
    .run(next.title, next.description, next.status, taskId);
  return next;
}

export async function deleteTask(taskId: string): Promise<boolean> {
  const res = sqlite.prepare("DELETE FROM tasks WHERE id = ?").run(taskId);
  return Number(res.changes) > 0;
}

export async function markTasksDone(userId: string, taskIds: string[]): Promise<number> {
  let updated = 0;
  const stmt = sqlite.prepare(
    "UPDATE tasks SET status = 'DONE' WHERE userId = ? AND id = ? AND status != 'DONE'",
  );
  for (const id of taskIds) {
    updated += Number(stmt.run(userId, id).changes);
  }
  return updated;
}
