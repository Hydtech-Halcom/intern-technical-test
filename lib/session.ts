import "server-only";
import { randomUUID } from "node:crypto";
import { getUserById } from "./db";
import type { PublicUser } from "./types";

// ponytail: session disimpan di Map dalam memori. Upgrade: tabel session/Redis
// kalau butuh logout lintas instance server.
const g = globalThis as unknown as { __sessions?: Map<string, string> };
const sessions = (g.__sessions ??= new Map<string, string>());

export async function createSession(userId: string): Promise<string> {
  const token = randomUUID();
  sessions.set(token, userId);
  return token;
}

async function resolveToken(): Promise<string | undefined> {
  const { cookies } = await import("next/headers");
  return (await cookies()).get("session")?.value;
}

// Token divalidasi ke store session di server, jadi cookie hasil palsu/curian
// tidak otomatis memberi akses setelah logout.
export async function getCurrentUser(): Promise<PublicUser | undefined> {
  const token = await resolveToken();
  if (!token) return undefined;
  const userId = sessions.get(token);
  if (!userId) return undefined;
  const user = await getUserById(userId);
  if (!user) return undefined;
  return { id: user.id, name: user.name, email: user.email };
}

export async function sessionTokenExists(token: string): Promise<boolean> {
  return sessions.has(token);
}
