// ============================================================
// Database Types - Generated dari schema Supabase
// ============================================================

export type Shift = "Siang" | "Malam";
export type StatusAnggota = "Aktif" | "Nonaktif";
export type StatusTugas = "Pending" | "Proses" | "Selesai" | "Terlambat";
export type Prioritas = "Tinggi" | "Sedang" | "Rendah";
export type StatusKehadiran =
  | "hadir"
  | "izin"
  | "sakit"
  | "offday"
  | "cuti"
  | "alpha";
export type PrioritasPengumuman = "info" | "penting" | "urgent";

export interface Admin {
  id: string;
  nama: string;
  email: string | null;
  username: string;
  password: string;
  created_at: string;
}

export interface Member {
  id: number;
  nama: string;
  jabatan: string | null;
  shift: Shift | null;
  jam_kerja: string | null;
  email: string | null;
  phone: string | null;
  status: StatusAnggota;
  password: string | null;
  jobdesk: string[];
  jobdesk_links: Record<string, string>;
  created_at: string;
}

export interface Task {
  id: number;
  member_id: number;
  tugas: string;
  deskripsi: string | null;
  prioritas: Prioritas | null;
  status: StatusTugas | null;
  deadline: string | null;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: number;
  member_id: number;
  tanggal: string;
  job_index: number;
  done: boolean;
  waktu: string | null;
  created_at: string;
}

export interface DailyLog {
  id: number;
  member_id: number;
  tanggal: string;
  waktu: string | null;
  pesan: string;
  created_at: string;
}

export interface SosmedLink {
  id: number;
  member_id: number;
  tanggal: string;
  platform: string;
  link_index: number;
  url: string | null;
  created_at: string;
}

export interface SosmedAkun {
  id: number;
  platform: string;
  username: string;
  link: string | null;
  email: string | null;
  password: string | null;
  keterangan: string | null;
  created_by: string | null;
  created_by_name: string | null;
  created_at: string;
}

export interface Kehadiran {
  id: number;
  member_id: number;
  tanggal: string;
  status: StatusKehadiran;
  created_at: string;
}

export interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  prioritas: PrioritasPengumuman;
  read_by: (number | string)[];
  created_by: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      admin: { Row: Admin; Insert: Partial<Admin>; Update: Partial<Admin> };
      members: { Row: Member; Insert: Partial<Member>; Update: Partial<Member> };
      tasks: { Row: Task; Insert: Partial<Task>; Update: Partial<Task> };
      checklist: { Row: ChecklistItem; Insert: Partial<ChecklistItem>; Update: Partial<ChecklistItem> };
      logs: { Row: DailyLog; Insert: Partial<DailyLog>; Update: Partial<DailyLog> };
      sosmed_links: { Row: SosmedLink; Insert: Partial<SosmedLink>; Update: Partial<SosmedLink> };
      sosmed_akun: { Row: SosmedAkun; Insert: Partial<SosmedAkun>; Update: Partial<SosmedAkun> };
      kehadiran: { Row: Kehadiran; Insert: Partial<Kehadiran>; Update: Partial<Kehadiran> };
      pengumuman: { Row: Pengumuman; Insert: Partial<Pengumuman>; Update: Partial<Pengumuman> };
    };
  };
}
