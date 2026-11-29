"use client";

// Komponen ini membaca jam browser saat render. HTML dari server dibuat pada
// waktu request, sedangkan browser merender pada waktu mount, sehingga kedua
// nilai berbeda dan React melaporkan hydration mismatch.
export default function Clock() {
  const now = new Date();
  return <span className="muted">Waktu lokal: {now.toLocaleString("id-ID")}</span>;
}
