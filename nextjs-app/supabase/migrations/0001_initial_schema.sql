-- ============================================================
-- WARGANET DASHBOARD - INITIAL SCHEMA
-- Run di Supabase SQL Editor
-- ============================================================

-- Reset (jalankan kalau ingin clean install)
drop table if exists pengumuman, kehadiran, sosmed_akun, sosmed_links,
  logs, checklist, tasks, members, admin cascade;

-- ============================================================
-- TABEL ADMIN
-- ============================================================
create table admin (
  id text primary key default 'main',
  nama text default 'Admin',
  email text,
  username text unique default 'admin',
  password text default 'admin123',
  created_at timestamptz default now()
);
insert into admin (id) values ('main');

-- ============================================================
-- TABEL MEMBERS
-- ============================================================
create table members (
  id bigint primary key generated always as identity,
  nama text not null,
  jabatan text,
  shift text check (shift in ('Siang','Malam')),
  jam_kerja text,
  email text,
  phone text,
  status text default 'Aktif' check (status in ('Aktif','Nonaktif')),
  password text,
  jobdesk jsonb default '[]'::jsonb,
  jobdesk_links jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index idx_members_status on members(status);
create index idx_members_shift on members(shift);

-- ============================================================
-- TABEL TASKS
-- ============================================================
create table tasks (
  id bigint primary key generated always as identity,
  member_id bigint references members(id) on delete cascade,
  tugas text not null,
  deskripsi text,
  prioritas text check (prioritas in ('Tinggi','Sedang','Rendah')),
  status text check (status in ('Pending','Proses','Selesai','Terlambat')),
  deadline date,
  progress int default 0 check (progress between 0 and 100),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index idx_tasks_member on tasks(member_id);
create index idx_tasks_status on tasks(status);

-- ============================================================
-- TABEL CHECKLIST HARIAN
-- ============================================================
create table checklist (
  id bigint primary key generated always as identity,
  member_id bigint references members(id) on delete cascade,
  tanggal date not null,
  job_index int not null,
  done boolean default true,
  waktu text,
  created_at timestamptz default now(),
  unique(member_id, tanggal, job_index)
);
create index idx_checklist_member_date on checklist(member_id, tanggal);

-- ============================================================
-- TABEL CATATAN HARIAN
-- ============================================================
create table logs (
  id bigint primary key generated always as identity,
  member_id bigint references members(id) on delete cascade,
  tanggal date not null,
  waktu text,
  pesan text not null,
  created_at timestamptz default now()
);
create index idx_logs_member_date on logs(member_id, tanggal);

-- ============================================================
-- TABEL LINK SOSMED HARIAN (8 link per platform)
-- ============================================================
create table sosmed_links (
  id bigint primary key generated always as identity,
  member_id bigint references members(id) on delete cascade,
  tanggal date not null,
  platform text not null,
  link_index int not null check (link_index between 0 and 7),
  url text,
  created_at timestamptz default now(),
  unique(member_id, tanggal, platform, link_index)
);
create index idx_sosmed_links_member_date on sosmed_links(member_id, tanggal);

-- ============================================================
-- TABEL AKUN SOSMED
-- ============================================================
create table sosmed_akun (
  id bigint primary key generated always as identity,
  platform text not null,
  username text not null,
  link text,
  email text,
  password text,
  keterangan text,
  created_by text,
  created_by_name text,
  created_at timestamptz default now()
);

-- ============================================================
-- TABEL KEHADIRAN
-- ============================================================
create table kehadiran (
  id bigint primary key generated always as identity,
  member_id bigint references members(id) on delete cascade,
  tanggal date not null,
  status text check (status in ('hadir','izin','sakit','offday','cuti','alpha')),
  created_at timestamptz default now(),
  unique(member_id, tanggal)
);
create index idx_kehadiran_member on kehadiran(member_id, tanggal);

-- ============================================================
-- TABEL PENGUMUMAN
-- ============================================================
create table pengumuman (
  id bigint primary key generated always as identity,
  judul text not null,
  isi text not null,
  prioritas text default 'info' check (prioritas in ('info','penting','urgent')),
  read_by jsonb default '[]'::jsonb,
  created_by text,
  created_at timestamptz default now()
);
create index idx_pengumuman_created on pengumuman(created_at desc);

-- ============================================================
-- SEED DATA: 9 ANGGOTA WARGANET
-- ============================================================
insert into members (nama, jabatan, shift, jam_kerja, status, password, jobdesk) values
('Ipul', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'ipul123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb),
('Delon', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'delon123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di Prediksi ID dan Blogger"]'::jsonb),
('Aldi', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'aldi123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi dan video (logo coloknet) di FB dan Blogger","Mencari cara untuk perbanyak anggota di group Tele & WA"]'::jsonb),
('Yade', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'yade123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb),
('Akbar', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'akbar123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb),
('Rani', 'Anak Siang', 'Siang', '07.00-19.00', 'Aktif', 'rani123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb),
('Deo', 'Anak Malam', 'Malam', '19.00-07.00', 'Aktif', 'deo123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb),
('Yuda', 'Anak Malam', 'Malam', '19.00-07.00', 'Aktif', 'yuda123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi dan video (logo coloknet) di FB & Instagram","Mencari cara untuk perbanyak anggota di group Tele & WA"]'::jsonb),
('Pratama', 'Anak Malam', 'Malam', '19.00-07.00', 'Aktif', 'pratama123',
  '["Update admin result CN","Report domain","Upload video kesemua sosmed (logo coloknet) sebanyak 4 kali 3 jam sekali","Upload prediksi gambar dan (logo coloknet) di FB dan Blogger"]'::jsonb);

-- ============================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================
alter table admin enable row level security;
alter table members enable row level security;
alter table tasks enable row level security;
alter table checklist enable row level security;
alter table logs enable row level security;
alter table sosmed_links enable row level security;
alter table sosmed_akun enable row level security;
alter table kehadiran enable row level security;
alter table pengumuman enable row level security;

-- Policy: izinkan semua (untuk demo). Ganti ke aturan ketat di production.
create policy "Allow all on admin" on admin for all using (true) with check (true);
create policy "Allow all on members" on members for all using (true) with check (true);
create policy "Allow all on tasks" on tasks for all using (true) with check (true);
create policy "Allow all on checklist" on checklist for all using (true) with check (true);
create policy "Allow all on logs" on logs for all using (true) with check (true);
create policy "Allow all on sosmed_links" on sosmed_links for all using (true) with check (true);
create policy "Allow all on sosmed_akun" on sosmed_akun for all using (true) with check (true);
create policy "Allow all on kehadiran" on kehadiran for all using (true) with check (true);
create policy "Allow all on pengumuman" on pengumuman for all using (true) with check (true);
