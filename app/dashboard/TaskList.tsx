"use client";

import { useState } from "react";
import { bulkMarkDoneAction } from "@/lib/actions";
import type { Task } from "@/lib/types";

// Placeholder bulk action: checkbox & tombol sudah ada, tapi state selection
// belum terhubung dan server action belum mengubah data.
export default function TaskList({ tasks }: { tasks: Task[] }) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div>
      <div className="row" style={{ marginBottom: 12 }}>
        <button
          className="btn btn-primary"
          type="button"
          onClick={async () => {
            await bulkMarkDoneAction(selected);
          }}
        >
          Mark Selected as Done
        </button>
        <span className="muted">{selected.length} dipilih</span>
      </div>

      {tasks.length === 0 ? <p className="muted">Belum ada task.</p> : null}

      {tasks.map((task) => (
        <article key={task.id} className="task">
          <input
            type="checkbox"
            style={{ width: 16, height: 16, marginRight: 8 }}
            aria-label={`Pilih ${task.title}`}
            checked={selected.includes(task.id)}
            onChange={() => toggle(task.id)}
          />
          <span className={task.status === "DONE" ? "task-title done" : "task-title"}>
            {task.title}
          </span>{" "}
          <span className="badge">{task.status}</span>
        </article>
      ))}
    </div>
  );
}
