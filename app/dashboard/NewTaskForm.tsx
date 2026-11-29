"use client";

import { createTaskAction } from "@/lib/actions";

// Form create task. Input userId tersembunyi meniru payload dari client lama
// yang masih mengirim owner id dari browser.
export default function NewTaskForm({ userId }: { userId: string }) {
  return (
    <form action={createTaskAction} className="row">
      <input type="hidden" name="userId" value={userId} />
      <p style={{ flex: "2 1 240px" }}>
        <label htmlFor="new-title">Judul task</label>
        <input id="new-title" name="title" placeholder="Judul task baru" />
      </p>
      <p style={{ flex: "2 1 200px" }}>
        <label htmlFor="new-desc">Deskripsi</label>
        <input id="new-desc" name="description" placeholder="Opsional" />
      </p>
      <button className="btn btn-primary" type="submit">
        Tambah
      </button>
    </form>
  );
}
