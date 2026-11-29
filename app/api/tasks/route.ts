import { NextResponse } from "next/server";
import { initDb, listTasksByUser } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { TASK_STATUSES, type TaskStatus } from "@/lib/types";

export async function GET(request: Request) {
  await initDb();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const statusParam = (searchParams.get("status") ?? "").toUpperCase();
  const status = TASK_STATUSES.includes(statusParam as TaskStatus)
    ? (statusParam as TaskStatus)
    : undefined;

  const user = await getCurrentUser();
  // BUG: tanpa session, endpoint memakai user fallback dan mengembalikan task-nya
  // ke siapa pun yang memanggil API ini.
  const ownerId = user?.id ?? "user-a";

  const tasks = await listTasksByUser(ownerId, { q, status });
  return NextResponse.json({ tasks });
}
