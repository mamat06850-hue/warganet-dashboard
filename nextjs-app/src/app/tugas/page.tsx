"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import { getInitials, getAvatarColor, formatDate, getTodayStr } from "@/lib/utils";
import type { Member, Task } from "@/types/database";

export default function TugasPage() {
  const { session } = useAuthStore();
  const isAdmin = session?.role === "admin";
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<(Task & { member?: Member })[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    member_id: "", tugas: "", deskripsi: "",
    prioritas: "Sedang", status: "Proses",
    deadline: getTodayStr(), progress: 0,
  });

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("tugas-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const [m, t] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif"),
      supabase().from("tasks").select("*, member:members(*)").order("created_at", { ascending: false }),
    ]);
    setMembers(m.data || []);
    setTasks((t.data as any) || []);
  }

  function openForm(task?: Task) {
    if (task) {
      setEditId(task.id);
      setForm({
        member_id: String(task.member_id),
        tugas: task.tugas,
        deskripsi: task.deskripsi || "",
        prioritas: task.prioritas || "Sedang",
        status: task.status || "Proses",
        deadline: task.deadline || getTodayStr(),
        progress: task.progress,
      });
    } else {
      setEditId(null);
      setForm({
        member_id: "", tugas: "", deskripsi: "",
        prioritas: "Sedang", status: "Proses",
        deadline: getTodayStr(), progress: 0,
      });
    }
    setShowForm(true);
  }

  async function save() {
    const data = {
      member_id: Number(form.member_id),
      tugas: form.tugas,
      deskripsi: form.deskripsi,
      prioritas: form.prioritas as any,
      status: form.status as any,
      deadline: form.deadline,
      progress: Number(form.progress),
    };
    if (editId) await supabase().from("tasks").update(data).eq("id", editId);
    else await supabase().from("tasks").insert(data);
    setShowForm(false);
  }

  async function hapus(id: number) {
    if (!confirm("Hapus tugas?")) return;
    await supabase().from("tasks").delete().eq("id", id);
  }

  return (
    <DashboardLayout
      title="Data Tugas"
      subtitle="Kelola tugas anggota"
      actions={
        isAdmin && (
          <button
            onClick={() => openForm()}
            className="px-4 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white font-bold rounded-xl"
          >
            <i className="fas fa-plus mr-2"></i>Tambah Tugas
          </button>
        )
      }
    >
      <div className="glass-card p-6 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs uppercase font-bold text-white border-b-2 border-red-900">
              <th className="p-3">Anggota</th>
              <th className="p-3">Tugas</th>
              <th className="p-3">Prioritas</th>
              <th className="p-3">Tenggat</th>
              <th className="p-3">Status</th>
              <th className="p-3">Progres</th>
              {isAdmin && <th className="p-3">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-3">
                  {t.member && (
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs text-white"
                        style={{ background: getAvatarColor(t.member.nama) }}
                      >
                        {getInitials(t.member.nama)}
                      </div>
                      <div>
                        <div className="font-bold text-white">{t.member.nama}</div>
                        <div className="text-xs text-red-300">{t.member.jabatan}</div>
                      </div>
                    </div>
                  )}
                </td>
                <td className="p-3 text-red-100">{t.tugas}</td>
                <td className="p-3 font-bold" style={{
                  color: t.prioritas === "Tinggi" ? "#f87171" : t.prioritas === "Sedang" ? "#fbbf24" : "#34d399"
                }}>{t.prioritas}</td>
                <td className="p-3 text-red-300 text-sm">{t.deadline ? formatDate(t.deadline) : "-"}</td>
                <td className="p-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold" style={{
                    background: t.status === "Selesai" ? "rgba(16,185,129,0.2)"
                      : t.status === "Proses" ? "rgba(99,102,241,0.2)"
                      : t.status === "Pending" ? "rgba(245,158,11,0.2)"
                      : "rgba(239,68,68,0.2)",
                    color: t.status === "Selesai" ? "#34d399"
                      : t.status === "Proses" ? "#818cf8"
                      : t.status === "Pending" ? "#fbbf24" : "#f87171",
                  }}>{t.status}</span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2 min-w-[120px]">
                    <div className="flex-1 h-1.5 bg-red-900 rounded-full overflow-hidden">
                      <div className="h-full" style={{
                        width: `${t.progress}%`,
                        background: t.progress >= 75 ? "#10b981" : t.progress >= 40 ? "#f59e0b" : "#ef4444",
                      }}></div>
                    </div>
                    <span className="text-xs text-red-200 font-bold w-9">{t.progress}%</span>
                  </div>
                </td>
                {isAdmin && (
                  <td className="p-3">
                    <div className="flex gap-1">
                      <button onClick={() => openForm(t)}
                        className="px-2 py-1 bg-amber-500 text-white text-xs rounded">
                        <i className="fas fa-pen"></i>
                      </button>
                      <button onClick={() => hapus(t.id)}
                        className="px-2 py-1 bg-red-500 text-white text-xs rounded">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur flex items-center justify-center p-4"
          onClick={() => setShowForm(false)}>
          <div className="glass-card p-8 w-full max-w-lg" style={{ background: "rgba(127,29,29,0.95)" }}
            onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white mb-5">
              <i className="fas fa-plus-circle mr-2"></i>{editId ? "Edit Tugas" : "Tambah Tugas"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-red-200 mb-1">Anggota</label>
                <select value={form.member_id} onChange={(e) => setForm({ ...form, member_id: e.target.value })}
                  className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm" required>
                  <option value="">-- Pilih --</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-red-200 mb-1">Tugas</label>
                <input value={form.tugas} onChange={(e) => setForm({ ...form, tugas: e.target.value })}
                  className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-red-200 mb-1">Keterangan</label>
                <textarea value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} rows={2}
                  className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm resize-none"></textarea>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-red-200 mb-1">Prioritas</label>
                  <select value={form.prioritas} onChange={(e) => setForm({ ...form, prioritas: e.target.value })}
                    className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm">
                    <option>Tinggi</option><option>Sedang</option><option>Rendah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-red-200 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm">
                    <option>Pending</option><option>Proses</option><option>Selesai</option><option>Terlambat</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-red-200 mb-1">Tenggat</label>
                  <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-red-200 mb-1">Progres (%)</label>
                  <input type="number" min="0" max="100" value={form.progress}
                    onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-5 py-2 bg-red-950/40 border border-red-900/40 text-red-200 rounded-xl">
                Batal
              </button>
              <button onClick={save} className="px-5 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white font-bold rounded-xl">
                <i className="fas fa-save mr-2"></i>Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
