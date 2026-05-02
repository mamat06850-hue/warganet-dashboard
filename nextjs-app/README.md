# 🎯 HALLO WARGANET - Dasbor Manajemen (Next.js)

Aplikasi dasbor manajemen tim Warganet yang dibangun dengan **Next.js 14, TypeScript, Tailwind CSS, dan Supabase** (PostgreSQL real-time).

## ✨ Fitur Utama

- 🔐 **Login Multi-User** — Admin & Anggota dengan hak akses berbeda
- 📊 **Dashboard** — Statistik real-time tugas dan anggota
- 👥 **Jobdesk Anggota** — Daftar pekerjaan per shift Siang/Malam
- 👁️ **Aktivitas Anggota** — Monitoring progres harian (admin)
- 📝 **Laporan Kerjaan** — Checklist + catatan + 8 link sosmed/platform
- 🔗 **Akun Sosial Media** — Manajemen akun semua platform
- 📢 **Pengumuman** — Broadcast info dari admin
- 📅 **Kehadiran** — Rekap kehadiran bulanan
- 🏆 **Performa Anggota** — Peringkat performa harian
- ✅ **Data Tugas** — CRUD tugas anggota
- 🌗 **Atur Pencahayaan** — Slider mode terang/redup
- ⚡ **Real-time Sync** — Perubahan langsung tersinkron di semua perangkat

---

## 🚀 Cara Setup

### 1. Setup Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** di dashboard Supabase
3. Copy & paste seluruh isi `supabase/migrations/0001_initial_schema.sql`
4. Klik **Run** untuk eksekusi
5. Buka **Settings → API** dan catat:
   - `Project URL`
   - `anon public key`

### 2. Install Dependencies

```bash
cd nextjs-app
npm install
```

### 3. Konfigurasi Environment

Buat file `.env.local` di root `nextjs-app/`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 🔑 Akun Default

### Admin
- **Username:** `admin`
- **Kata Sandi:** `admin123`

### Anggota
| Nama | Kata Sandi |
|------|-----------|
| Ipul | `ipul123` |
| Delon | `delon123` |
| Aldi | `aldi123` |
| Yade | `yade123` |
| Akbar | `akbar123` |
| Rani | `rani123` |
| Deo | `deo123` |
| Yuda | `yuda123` |
| Pratama | `pratama123` |

---

## 📦 Build & Deploy

### Build Production

```bash
npm run build
npm start
```

### Deploy ke Vercel (Disarankan)

1. Push repo ke GitHub
2. Import di [vercel.com](https://vercel.com)
3. Tambahkan environment variables di Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

URL akan tersedia di `https://your-project.vercel.app`

### Deploy ke Netlify

1. Build: `npm run build`
2. Drag & drop folder `.next` ke [netlify.com](https://netlify.com)
3. Tambahkan environment variables

---

## 🏗️ Struktur Proyek

```
nextjs-app/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx            # Halaman Login
│   │   ├── dashboard/          # Dashboard Overview
│   │   ├── jobdesk/            # Jobdesk Anggota
│   │   ├── aktivitas/          # Monitoring Admin
│   │   ├── laporan/            # Laporan Kerjaan + Sosmed
│   │   ├── sosmed/             # Akun Sosial Media
│   │   ├── pengumuman/         # Pengumuman
│   │   ├── kehadiran/          # Kehadiran Bulanan
│   │   ├── performa/           # Peringkat Performa
│   │   └── tugas/              # CRUD Tugas
│   ├── components/             # React Components
│   │   ├── DashboardLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── ThemeProvider.tsx
│   ├── lib/
│   │   ├── supabase/           # Supabase Client
│   │   └── utils.ts
│   ├── store/                  # Zustand State
│   │   ├── auth-store.ts
│   │   └── theme-store.ts
│   └── types/
│       └── database.ts         # TypeScript types
├── supabase/
│   └── migrations/             # SQL schema
└── README.md
```

---

## 🛠️ Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (PostgreSQL + Realtime)
- **Zustand** (state management)
- **Chart.js** (grafik)
- **Font Awesome** (ikon)

---

## 📝 Catatan

- Aplikasi menggunakan **localStorage** untuk session (Zustand persist)
- Semua data tersimpan di Supabase PostgreSQL
- Real-time sync aktif untuk semua tabel
- Row Level Security (RLS) saat ini set ke "allow all" untuk demo — perketat sebelum production

---

## 📄 Lisensi

Proyek pribadi tim Warganet.
