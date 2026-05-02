"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import type { Member, Task } from "@/types/database";
import { getInitials, getAvatarColor, formatDate } from "@/lib/utils";

interface Stats {
  totalAnggota: number;
  selesai: number;
  proses: number;
  terlambat: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalAnggota: 0,
    selesai: 0,
    proses: 0,
    terlambat: 0,
  });
  const [tasks, setTasks] = useState<(Task & { member?: Member })[]>([]);

  useEffect(() => {
    loadData();
    // Realtime subscription
    const channel = supabase()
      .channel("dashboard-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, loadData)
      .on("postgres_changes", { event: "*", schema: "public", table: "members" }, loadData)
      .subscribe();
    return () => {
      supabase().removeChannel(channel);
    };
  }, []);

  async function loadData() {
    const [m, t] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif"),
      supabase().from("tasks").select("*, member:members(*)").order("created_at", { ascending: false }),
    ]);

    setStats({
      totalAnggota: m.data?.length || 0,
      selesai: t.data?.filter((x) => x.status === "Selesai").length || 0,
      proses: t.data?.filter((x) => x.status === "Proses").length || 0,
      terlambat: t.data?.filter((x) => x.status === "Terlambat").length || 0,
    });
    setTasks((t.data as any) || []);
  }

  return (
    <DashboardLayout
      title="Dasbor Warganet"
      subtitle="Ringkasan kerjaan seluruh anggota tim"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon="fa-users" value={stats.totalAnggota} label="Total Anggota" color="#818cf8" />
        <StatCard icon="fa-check-circle" value={stats.selesai} label="Tugas Selesai" color="#34d399" />
        <StatCard icon="fa-spinner" value={stats.proses} label="Sedang Dikerjakan" color="#fbbf24" />
        <StatCard icon="fa-exclamation-triangle" value={stats.terlambat} label="Terlambat" color="#f87171" />
      </div>

      {/* Table */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <i className="fas fa-clipboard-list text-red-300"></i> Data Kerjaan Anggota
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs uppercase font-bold text-white border-b-2 border-red-900">
                <th className="p-3">Anggota</th>
                <th className="p-3">Tugas</th>
                <th className="p-3">Prioritas</th>
                <th className="p-3">Tenggat</th>
                <th className="p-3">Status</th>
                <th className="p-3">Progres</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center p-10 text-red-300">
                    <i className="fas fa-inbox text-3xl mb-3 block opacity-40"></i>
                    Belum ada data tugas
                  </td>
                </tr>
              )}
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
                          <div className="text-xs text-red-300 font-semibold">
                            {t.member.jabatan}
                          </div>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="p-3 text-red-100">{t.tugas}</td>
                  <td className="p-3">
                    <PrioritasBadge prioritas={t.prioritas || ""} />
                  </td>
                  <td className="p-3 text-red-300 text-sm">
                    {t.deadline ? formatDate(t.deadline) : "-"}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={t.status || ""} />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2 min-w-[120px]">
                      <div className="flex-1 h-1.5 bg-red-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${t.progress}%`,
                            background:
                              t.progress >= 75
                                ? "#10b981"
                                : t.progress >= 40
                                ? "#f59e0b"
                                : "#ef4444",
                          }}
                        ></div>
                      </div>
                      <span className="text-xs text-red-200 font-bold min-w-[35px]">
                        {t.progress}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, value, label, color }: { icon: string; value: number; label: string; color: string }) {
  return (
    <div className="glass-card p-6 transition hover:-translate-y-0.5">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-4"
        style={{ background: color + "20", color }}
      >
        <i className={`fas ${icon}`}></i>
      </div>
      <div className="text-3xl font-extrabold text-white">{value}</div>
      <div className="text-sm text-red-200 mt-1 font-bold">{label}</div>
    </div>
  );
}

function PrioritasBadge({ prioritas }: { prioritas: string }) {
  const color =
    prioritas === "Tinggi" ? "#f87171" : prioritas === "Sedang" ? "#fbbf24" : "#34d399";
  return (
    <span style={{ color }} className="font-bold">
      {prioritas}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Selesai: "bg-emerald-500/20 text-emerald-400",
    Proses: "bg-indigo-500/20 text-indigo-400",
    Pending: "bg-amber-500/20 text-amber-400",
    Terlambat: "bg-red-500/20 text-red-400",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
        colors[status] || ""
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {status}
    </span>
  );
}
