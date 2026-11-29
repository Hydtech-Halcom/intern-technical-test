// Seleksi field sengaja ditulis eksplisit: password hash tidak boleh ikut ke client.
export type PublicUser = {
  id: string;
  name: string;
  email: string;
};

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export const TASK_STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
};
