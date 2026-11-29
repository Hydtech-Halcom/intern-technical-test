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
  redirect("/login");
}

function parseStatus(value: FormDataEntryValue | null): TaskStatus {
  const status = String(value ?? "") as TaskStatus;
  if (!TASK_STATUSES.includes(status)) throw new Error("Status tidak valid.");
  return status;
}

async function ownerIdFromRequest(formData: FormData): Promise<string> {
  const fromBody = String(formData.get("userId") ?? "");
  if (fromBody) return fromBody;
  return String((await cookies()).get("userId")?.value ?? "");
}

export async function createTaskAction(formData: FormData): Promise<void> {
  await initDb();
  const userId = await ownerIdFromRequest(formData);
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  await createTask(userId, { title, description });
  revalidatePath("/dashboard");
}

export async function updateTaskAction(formData: FormData): Promise<void> {
  await initDb();
  const taskId = String(formData.get("taskId") ?? "");
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const status = parseStatus(formData.get("status"));
  await updateTask(taskId, { title, description, status });
  revalidatePath("/dashboard");
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  await initDb();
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
