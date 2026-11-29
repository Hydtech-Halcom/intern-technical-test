"use client";

export default function Clock() {
  const now = new Date();
  return <span className="muted">Waktu lokal: {now.toLocaleString("id-ID")}</span>;
}
