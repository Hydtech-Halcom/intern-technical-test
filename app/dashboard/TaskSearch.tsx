"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TASK_STATUSES } from "@/lib/types";

// Pencarian versi lama: request dikirim setiap kali pengguna mengetik dan
// tidak disimpan di URL.
export default function TaskSearch({
  initialQ,
  initialStatus,
}: {
  initialQ: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [status, setStatus] = useState(initialStatus);
  const [result, setResult] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/tasks?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data: { tasks?: unknown[]; error?: string }) =>
        setResult(data.error ?? `${data.tasks?.length ?? 0} task ditemukan`),
      )
      .catch(() => {
        /* request dibatalkan */
      });
    return () => controller.abort();
  }, [q, status]);

  // Router hanya dipakai untuk refresh manual supaya halaman terasa interaktif.
  const refresh = () => router.refresh();

  return (
    <div>
      <div className="row">
        <p>
          <label htmlFor="q">Cari</label>
          <input
            id="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="judul atau deskripsi"
          />
        </p>
        <p>
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">Semua</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </p>
        <button className="btn" type="button" onClick={refresh}>
          Refresh
        </button>
      </div>
      <p className="muted">{result}</p>
    </div>
  );
}
