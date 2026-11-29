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

## Peta kode

| Path | Isi |
| --- | --- |
| `app/login/*` | Halaman login + `LoginForm` (client, `useActionState`) |
| `app/dashboard/page.tsx` | Halaman dashboard (memuat data task) |
| `app/dashboard/*.tsx` | `Clock`, `NewTaskForm`, `TaskActions`, `TaskSearch`, `TaskList`, `LogoutButton` |
| `app/api/tasks/route.ts` | Endpoint `GET /api/tasks?q=&status=` yang dipakai pencarian lama |
| `lib/actions.ts` | Server Actions: login, logout, create/update/delete task, `bulkMarkDoneAction` |
| `lib/db.ts` | SQLite store (`node:sqlite`) + fungsi task (create/list/update/delete/markTasksDone) |
| `lib/session.ts` | `createSession`, `getCurrentUser`, `sessionTokenExists` |
| `lib/password.ts` | `hashPassword` / `verifyPassword` (scrypt) |
| `proxy.ts` | Pemeriksaan awal rute `/dashboard` (konvensi Proxy Next.js 16) |

## Catatan untuk peserta

- Aplikasi **sengaja mengandung bug** pada login/logout, ownership CRUD, hydration, pencarian, dan bulk action. Jangan mengasumsikan perilaku yang ada sudah benar.
- Komentar `BUG:` menandai titik masalah utama. Tidak semua masalah diberi komentar — baca juga alur autentikasi dan query data.
- Helper password dan session sudah tersedia; fokus pada flow dan keamanan, bukan membuat auth framework dari nol.
- Proxy hanya pemeriksaan awal rute; kontrol sesungguhnya harus ada di Server Action / Route Handler / data-access.
