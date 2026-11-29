# Mini CRM / Task Tracker — Intern Assessment Starter

Next.js 16 (App Router) + TypeScript. Data disimpan di **SQLite** (`dev.db`, lewat modul builtin Node `node:sqlite`) dengan seed otomatis, jadi tidak perlu install database atau akun layanan. File `dev.db` dibuat otomatis saat pertama kali dijalankan dan tidak di-commit.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # verifikasi production build
npm run lint
```

## Akun demo

| User | Email | Password | Task |
| --- | --- | --- | --- |
| A | `andi@demo.test` | `rahasia123` | `task-a1` … `task-a3` (TODO, IN_PROGRESS, DONE) |
| B | `bunga@demo.test` | `rahasia456` | `task-b1`, `task-b2` |

Seed dijalankan otomatis pada request pertama ke login/dashboard/API. Hapus `dev.db` (beserta `dev.db-wal` / `dev.db-shm`) untuk reset data.

## Requirement

### Prasyarat

| Kebutuhan | Nilai |
| --- | --- |
| Node.js | `>= 22.5` (wajib, karena `lib/db.ts` memakai modul builtin `node:sqlite`) |
| npm | `>= 10` |
| Database / layanan eksternal | tidak ada |

### Yang harus dikerjakan

1. **Autentikasi** — login hanya memberi akses bila kredensial benar; logout benar-benar mengakhiri sesi sehingga cookie lama tidak bisa dipakai lagi.
2. **Otorisasi data** — setiap user hanya bisa membaca dan mengubah task miliknya sendiri; identitas pemilik diambil dari sesi di server, bukan dari nilai yang dikirim client.
3. **Rendering dashboard** — halaman hanya tampil untuk sesi valid dan bebas error hydration di browser.
4. **Pencarian & filter** — kondisi pencarian tercermin di URL (bisa di-refresh/di-share) dan tidak mengirim request berlebihan saat mengetik.
5. **Aksi massal** — bulk mark-done benar-benar mengubah data, menangani kondisi kosong, dan memberi umpan balik saat gagal.

### Batasan teknis

- Tetap Next.js App Router + TypeScript; jangan pindah framework atau ganti model data.
- Jangan menambah dependency baru tanpa alasan yang bisa dijelaskan.
- Jangan mengubah fixture, akun demo, atau skema seed.
- `npm run build` dan `npm run lint` harus lolos tanpa error.
- Kontrol akses diletakkan di Server Action / Route Handler / data-access, bukan hanya di UI.
- `proxy.ts` hanya pemeriksaan awal rute, bukan satu-satunya pengaman.

## Peta kode

| Path | Isi |
| --- | --- |
| `app/login/*` | Halaman login + `LoginForm` (client, `useActionState`) |
| `app/dashboard/page.tsx` | Halaman dashboard (memuat data task) |
| `app/dashboard/*.tsx` | `Clock`, `NewTaskForm`, `TaskActions`, `TaskSearch`, `TaskList`, `LogoutButton` |
| `app/api/tasks/route.ts` | Endpoint `GET /api/tasks?q=&status=` |
| `lib/actions.ts` | Server Actions: login, logout, create/update/delete task, `bulkMarkDoneAction` |
| `lib/db.ts` | SQLite store (`node:sqlite`) + fungsi task (create/list/update/delete/markTasksDone) |
| `lib/session.ts` | `createSession`, `getCurrentUser`, `sessionTokenExists` |
| `lib/password.ts` | `hashPassword` / `verifyPassword` (scrypt) |
| `proxy.ts` | Pemeriksaan awal rute `/dashboard` (konvensi Proxy Next.js 16) |

## Catatan untuk peserta

- Kerjakan sesuai brief dari interviewer. Jangan mengasumsikan perilaku yang ada sudah benar.
- Kode sengaja ditulis tanpa komentar penunjuk; baca langsung alur autentikasi, otorisasi data, dan komponen UI untuk menemukan masalahnya.
- Helper password dan session sudah tersedia; fokus pada flow dan keamanan, bukan membuat auth framework dari nol.
- Proxy hanya pemeriksaan awal rute; kontrol sesungguhnya harus ada di Server Action / Route Handler / data-access.
