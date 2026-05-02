"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { getInitials, getAvatarColor, getTodayStr } from "@/lib/utils";
import type { Member, Task, ChecklistItem, DailyLog } from "@/types/database";

interface MemberStat extends Member {
  done: number;
  total: number;
  pct: number;
  tasksDone: number;
  tasksTotal: number;
  logsCount: number;
}

export default function PerformaPage() {
  const [stats, setStats] = useState<MemberStat[]>([]);

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("performa-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "checklist" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "logs" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const today = getTodayStr();
    const [m, c, t, l] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif"),
      supabase().from("checklist").select("*").eq("tanggal", today),
      supabase().from("tasks").select("*"),
      supabase().from("logs").select("*").eq("tanggal", today),
    ]);
    const members = m.data || [];
    const checks = c.data || [];
    const tasks = t.data || [];
    const logs = l.data || [];

    const result = members.map<MemberStat>((mem) => {
      const jobs = mem.jobdesk || [];
      const myChecks = checks.filter((c) => c.member_id === mem.id && c.done);
      const myTasks = tasks.filter((t) => t.member_id === mem.id);
      const myLogs = logs.filter((l) => l.member_id === mem.id);
      const done = jobs.filter((_: any, i: number) => myChecks.find((mc) => mc.job_index === i)).length;
      const pct = jobs.length > 0 ? Math.round((done / jobs.length) * 100) : 0;
      return {
        ...mem,
        done,
        total: jobs.length,
        pct,
        tasksDone: myTasks.filter((t) => t.status === "Selesai").length,
        tasksTotal: myTasks.length,
        logsCount: myLogs.length,
      };
    }).sort((a, b) => b.pct - a.pct);

    setStats(result);
  }

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <DashboardLayout title="Performa Anggota" subtitle="Peringkat performa hari ini">
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <i className="fas fa-trophy text-amber-400"></i> Peringkat Performa Hari Ini
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase font-bold text-white border-b-2 border-red-900">
                <th className="p-3 text-center">No</th>
                <th className="p-3">Anggota</th>
                <th className="p-3 text-center">Shift</th>
                <th className="p-3 text-center">Jobdesk</th>
                <th className="p-3 text-center">Progres</th>
                <th className="p-3 text-center">Tugas</th>
                <th className="p-3 text-center">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((m, i) => {
                const color = m.pct >= 100 ? "#10b981" : m.pct >= 50 ? "#f59e0b" : "#ef4444";
                return (
                  <tr key={m.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-center text-xl">{i < 3 ? medals[i] : `${i + 1}.`}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white"
                          style={{ background: getAvatarColor(m.nama) }}
                        >
                          {getInitials(m.nama)}
                        </div>
                        <div>
                          <div className="font-bold text-white">{m.nama}</div>
                          <div className="text-xs text-red-300">{m.jabatan}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className="px-2 py-1 rounded-md text-xs font-bold"
                        style={{
                          background: m.shift === "Siang" ? "rgba(251,191,36,0.2)" : "rgba(239,68,68,0.2)",
                          color: m.shift === "Siang" ? "#fbbf24" : "#fca5a5",
                        }}
                      >
                        {m.shift}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-red-200">
                      {m.done}/{m.total}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-16 h-1.5 bg-white/10 rounded overflow-hidden">
                          <div className="h-full" style={{ width: `${m.pct}%`, background: color }}></div>
                        </div>
                        <span className="font-extrabold text-sm" style={{ color }}>
                          {m.pct}%
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center font-bold text-red-200">
                      {m.tasksDone}/{m.tasksTotal}
                    </td>
                    <td className="p-3 text-center font-bold text-amber-400">{m.logsCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
