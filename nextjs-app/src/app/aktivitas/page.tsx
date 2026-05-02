"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { getInitials, getAvatarColor, getTodayStr } from "@/lib/utils";
import type { Member, ChecklistItem, DailyLog } from "@/types/database";

export default function AktivitasPage() {
  const router = useRouter();
  const { session } = useAuthStore();
  const [members, setMembers] = useState<Member[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    if (session && session.role !== "admin") router.replace("/dashboard");
  }, [session, router]);

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("aktivitas-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "checklist" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "logs" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const today = getTodayStr();
    const [m, c, l] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif").order("nama"),
      supabase().from("checklist").select("*").eq("tanggal", today),
      supabase().from("logs").select("*").eq("tanggal", today).order("created_at"),
    ]);
    setMembers(m.data || []);
    setChecklist(c.data || []);
    setLogs(l.data || []);
  }

  const siang = members.filter((m) => m.shift === "Siang");
  const malam = members.filter((m) => m.shift === "Malam");

  return (
    <DashboardLayout title="Aktivitas Anggota" subtitle="Monitoring kerjaan & progres harian">
      {[
        { title: "Shift Siang", icon: "fa-sun", color: "#fbbf24", time: "07.00 - 19.00", list: siang },
        { title: "Shift Malam", icon: "fa-moon", color: "#818cf8", time: "19.00 - 07.00", list: malam },
      ].map((shift) => (
        <div key={shift.title}>
          <div className="font-bold py-3 flex items-center gap-2" style={{ color: shift.color }}>
            <i className={`fas ${shift.icon}`}></i> {shift.title}
            <span className="ml-auto text-xs opacity-60">{shift.time}</span>
          </div>
          {shift.list.map((m) => {
            const jobs = m.jobdesk || [];
            const myChecks = checklist.filter((c) => c.member_id === m.id);
            const myLogs = logs.filter((l) => l.member_id === m.id);
            const done = jobs.filter((_, i) => myChecks.find((c) => c.job_index === i && c.done)).length;
            const pct = jobs.length > 0 ? Math.round((done / jobs.length) * 100) : 0;
            const color = pct >= 100 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
            const isOpen = openId === m.id;

            return (
              <div key={m.id} className="glass-card mb-4 overflow-hidden">
                <div
                  className="flex items-center gap-3 p-5 cursor-pointer hover:bg-white/5"
                  onClick={() => setOpenId(isOpen ? null : m.id)}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white"
                    style={{ background: getAvatarColor(m.nama) }}
                  >
                    {getInitials(m.nama)}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white">{m.nama}</div>
                    <div className="text-xs text-red-300">
                      {m.jabatan} • {m.jam_kerja} • {myLogs.length} catatan
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full" style={{ width: `${pct}%`, background: color }}></div>
                    </div>
                    <div className="text-base font-extrabold" style={{ color }}>
                      {pct}%
                    </div>
                  </div>
                  <i className={`fas fa-chevron-down ml-2 text-red-400 transition ${isOpen ? "rotate-180" : ""}`}></i>
                </div>

                {isOpen && (
                  <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="text-xs uppercase font-bold text-red-300 mb-2">
                        <i className="fas fa-clipboard-check text-emerald-400 mr-1"></i>
                        Daftar Jobdesk ({done}/{jobs.length})
                      </div>
                      {jobs.length === 0 ? (
                        <div className="text-sm text-red-400 italic">Belum ada jobdesk</div>
                      ) : jobs.map((job, i) => {
                        const isDone = myChecks.find((c) => c.job_index === i && c.done);
                        return (
                          <div key={i} className="flex items-center gap-2 py-1 text-sm">
                            <i className={`fas fa-${isDone ? "check-circle text-emerald-400" : "circle text-red-900"} text-xs w-4`}></i>
                            <span className={`flex-1 text-red-100 ${isDone ? "line-through opacity-50" : ""}`}>
                              {job}
                            </span>
                            {isDone?.waktu && <span className="text-xs text-emerald-400">{isDone.waktu}</span>}
                          </div>
                        );
                      })}
                    </div>
                    <div>
                      <div className="text-xs uppercase font-bold text-red-300 mb-2">
                        <i className="fas fa-pen-fancy text-amber-400 mr-1"></i>
                        Catatan Harian ({myLogs.length})
                      </div>
                      {myLogs.length === 0 ? (
                        <div className="text-sm text-red-400 italic">
                          <i className="fas fa-pen-fancy mr-1 opacity-40"></i>
                          Belum ada catatan
                        </div>
                      ) : myLogs.map((log) => (
                        <div key={log.id} className="flex gap-2 py-1.5 border-b border-white/5 text-sm">
                          <span className="text-xs text-red-400 font-bold min-w-[42px]">{log.waktu}</span>
                          <span className="flex-1 text-red-100">{log.pesan}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </DashboardLayout>
  );
}
