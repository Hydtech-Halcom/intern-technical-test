import Link from "next/link";
import { initDb, listTasksByUser } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import Clock from "./Clock";
import LogoutButton from "./LogoutButton";
import NewTaskForm from "./NewTaskForm";
import TaskActions from "./TaskActions";
import TaskSearch from "./TaskSearch";

export default async function DashboardPage() {
  await initDb();

  // BUG: halaman tidak mewajibkan session. Tanpa cookie valid, user fallback
  // tetap dipakai sehingga dashboard dan task orang lain bisa diakses.
  const user = (await getCurrentUser()) ?? { id: "user-a", name: "Guest", email: "" };
  const tasks = await listTasksByUser(user.id);

  return (
    <div className="layout">
      <div className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">
            {user.name} · <Clock />
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Link className="nav-link active" href="/dashboard">
            Tasks
          </Link>
          <LogoutButton />
        </div>
      </div>

      <section className="card">
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Task baru</h2>
        <NewTaskForm userId={user.id} />
      </section>

      <section className="card">
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Cari task</h2>
        <TaskSearch initialQ="" initialStatus="ALL" />
      </section>

      <section className="card">
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Daftar task ({tasks.length})</h2>
        {tasks.length === 0 ? <p className="muted">Belum ada task.</p> : null}
        {tasks.map((task) => (
          <article key={task.id} className="task">
            <div className="task-head">
              <h3 className={task.status === "DONE" ? "task-title done" : "task-title"}>
                {task.title}
              </h3>
              <span className="badge">{task.status}</span>
            </div>
            <p className="muted">{task.description || "—"}</p>
            <TaskActions task={task} />
          </article>
        ))}
      </section>
    </div>
  );
}
