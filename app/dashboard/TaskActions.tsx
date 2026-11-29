"use client";

import { deleteTaskAction, updateTaskAction } from "@/lib/actions";
import { TASK_STATUSES, type Task } from "@/lib/types";

// Aksi per task. taskId dikirim sebagai field form tersembunyi.
export default function TaskActions({ task }: { task: Task }) {
  return (
    <div className="task-actions">
      <form action={updateTaskAction}>
        <input type="hidden" name="taskId" value={task.id} />
        <input name="title" defaultValue={task.title} aria-label="Judul" />
        <input name="description" defaultValue={task.description} aria-label="Deskripsi" />
        <select name="status" defaultValue={task.status} aria-label="Status">
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn" type="submit">
          Simpan
        </button>
      </form>
      <form action={deleteTaskAction}>
        <input type="hidden" name="taskId" value={task.id} />
        <button className="btn btn-danger" type="submit">
          Hapus
        </button>
      </form>
    </div>
  );
}
