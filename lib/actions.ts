"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createTask, deleteTask, getUserByEmail, initDb, updateTask } from "./db";
import { createSession } from "./session";
import { hashPassword, verifyPassword } from "./password";
import { TASK_STATUSES, type TaskStatus } from "./types";

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  await initDb();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  // BUG: hanya memeriksa bahwa email terdaftar. Password tidak diverifikasi,
  // sehingga email yang cocok dengan password salah tetap mendapat session.
  const user = await getUserByEmail(email);
  void password;
  if (!user) return { error: "Email atau password salah." };

  const token = await createSession(user.id);
  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  // BUG: hanya redirect. Session token di store maupun cookie tidak dihapus,
  // sehingga cookie lama masih bisa dipakai membuka /dashboard.
  redirect("/login");
}

function parseStatus(value: FormDataEntryValue | null): TaskStatus {
  const status = String(value ?? "") as TaskStatus;
  if (!TASK_STATUSES.includes(status)) throw new Error("Status tidak valid.");
  return status;
}

/* BUG: owner diambil dari cookie userId yang dikirim client, bukan dari session. */
async function ownerIdFromRequest(formData: FormData): Promise<string> {
  const fromBody = String(formData.get("userId") ?? "");
  if (fromBody) return fromBody;
  return String((await cookies()).get("userId")?.value ?? "");
}

export async function createTaskAction(formData: FormData): Promise<void> {
  await initDb();
  /* BUG: owner dari body/cookie client, title tidak divalidasi. */
  const userId = await ownerIdFromRequest(formData);
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  await createTask(userId, { title, description });
  revalidatePath("/dashboard");
}

export async function updateTaskAction(formData: FormData): Promise<void> {
  await initDb();
  /* BUG: hanya mencari berdasarkan task id, tanpa memeriksa pemilik task. */
  const taskId = String(formData.get("taskId") ?? "");
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const status = parseStatus(formData.get("status"));
  await updateTask(taskId, { title, description, status });
  revalidatePath("/dashboard");
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  await initDb();
  /* BUG: delete berdasarkan id saja. */
  await deleteTask(String(formData.get("taskId") ?? ""));
  revalidatePath("/dashboard");
}

export type BulkState = { error?: string };

export async function bulkMarkDoneAction(ids: string[]): Promise<BulkState> {
  void ids;
  return { error: "Bulk action belum tersedia." };
}

/* Helper disediakan supaya peserta tidak perlu menulis kriptografi sendiri. */
export { hashPassword, verifyPassword };
