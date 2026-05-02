"use client";

import { useEffect, useRef, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import { getTodayStr } from "@/lib/utils";
import type { Member, Kehadiran, StatusKehadiran } from "@/types/database";

const STATUS_LIST: { key: StatusKehadiran | ""; label: string; icon: string; color: string }[] = [
  { key: "hadir", label: "Hadir", icon: "H", color: "#10b981" },
  { key: "izin", label: "Izin", icon: "I", color: "#f59e0b" },
  { key: "sakit", label: "Sakit", icon: "S", color: "#ef4444" },
  { key: "offday", label: "Libur", icon: "O", color: "#64748b" },
  { key: "cuti", label: "Cuti", icon: "C", color: "#8b5cf6" },
  { key: "alpha", label: "Alpha", icon: "A", color: "#dc2626" },
  { key: "", label: "Kosongkan", icon: "-", color: "#334155" },
];

export default function KehadiranPage() {
  const isAdmin = useAuthStore((s) => s.session?.role === "admin");
  const [bulan, setBulan] = useState(() => {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1).toString().padStart(2, "0");
  });
  const [members, setMembers] = useState<Member[]>([]);
  const [data, setData] = useState<Kehadiran[]>([]);
  const [dropdown, setDropdown] = useState<{ mid: number; tgl: string } | null>(null);

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("kehadiran-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "kehadiran" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, [bulan]);

  async function load() {
    const [m, k] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif").order("nama"),
      supabase().from("kehadiran").select("*").like("tanggal", `${bulan}%`),
    ]);
    setMembers(m.data || []);
    setData(k.data || []);
  }

  async function setStatus(memberId: number, tanggal: string, status: StatusKehadiran | "") {
    if (!isAdmin) return;
    const existing = data.find((d) => d.member_id === memberId && d.tanggal === tanggal);
    if (status === "") {
      if (existing) await supabase().from("kehadiran").delete().eq("id", existing.id);
    } else {
      if (existing) {
        await supabase().from("kehadiran").update({ status }).eq("id", existing.id);
      } else {
        await supabase().from("kehadiran").insert({ member_id: memberId, tanggal, status });
      }
    }
    setDropdown(null);
  }

  function getStatus(memberId: number, tanggal: string): StatusKehadiran | "" {
    return data.find((d) => d.member_id === memberId && d.tanggal === tanggal)?.status || "";
  }

  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const [year, month] = bulan.split("-").map(Number);
  const today = getTodayStr();
  const totals = STATUS_LIST.slice(0, 4).reduce<Record<string, number>>((a, s) => ({ ...a, [s.key]: 0 }), {});
  data.forEach((d) => { if (totals[d.status] !== undefined) totals[d.status]++; });

  return (
    <DashboardLayout title="Kehadiran Anggota" subtitle="Rekap kehadiran harian">
      <div className="glass-card p-4 mb-5 flex items-center gap-3 flex-wrap">
        <i className="fas fa-calendar-alt text-red-300"></i>
        <label className="font-bold text-red-200 text-sm">Bulan:</label>
        <input
          type="month"
          value={bulan}
          onChange={(e) => setBulan(e.target.value)}
          className="px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-xl text-white text-sm"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        {STATUS_LIST.slice(0, 4).map((s) => (
          <div key={s.key} className="glass-card p-5 text-center">
            <div className="text-3xl font-extrabold" style={{ color: s.color }}>
              {totals[s.key]}
            </div>
            <div className="text-xs text-red-200 mt-1 font-bold">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-card p-4 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left sticky left-0 bg-red-900/90 text-white" style={{ minWidth: 120 }}>
                Nama
              </th>
              {Array.from({ length: 31 }, (_, i) => {
                const d = i + 1;
                const dt = new Date(year, month - 1, d);
                const dStr = `${year}-${month.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
                const isToday = dStr === today;
                const isSunday = dt.getDay() === 0;
                return (
                  <th
                    key={d}
                    className="p-2 text-center font-bold uppercase"
                    style={{
                      color: isToday ? "#a78bfa" : isSunday ? "#f87171" : "#fff",
                    }}
                  >
                    {d}
                    <br />
                    <span className="text-[0.55rem]">{days[dt.getDay()]}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td
                  className="p-2 text-left font-bold sticky left-0 bg-red-900/90"
                  style={{ minWidth: 120 }}
                >
                  {m.nama}
                  <span
                    className="ml-2 text-[0.6rem] px-2 py-0.5 rounded"
                    style={{
                      background: m.shift === "Siang" ? "rgba(251,191,36,0.2)" : "rgba(129,140,248,0.2)",
                      color: m.shift === "Siang" ? "#fbbf24" : "#a78bfa",
                    }}
                  >
                    {m.shift}
                  </span>
                </td>
                {Array.from({ length: 31 }, (_, i) => {
                  const d = i + 1;
                  const dStr = `${year}-${month.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
                  const status = getStatus(m.id, dStr);
                  const s = STATUS_LIST.find((x) => x.key === status);
                  return (
                    <td
                      key={d}
                      className="p-1 text-center relative cursor-pointer hover:bg-white/5"
                      onClick={() => isAdmin && setDropdown(dropdown?.mid === m.id && dropdown.tgl === dStr ? null : { mid: m.id, tgl: dStr })}
                    >
                      <span
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold"
                        style={{
                          background: s ? s.color + "30" : "transparent",
                          color: s?.color || "#666",
                        }}
                      >
                        {s?.icon || "-"}
                      </span>
                      {dropdown?.mid === m.id && dropdown.tgl === dStr && (
                        <div
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-30 rounded-lg p-1.5 min-w-[130px]"
                          style={{
                            background: "rgba(127,29,29,0.95)",
                            backdropFilter: "blur(20px)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                          }}
                        >
                          {STATUS_LIST.map((opt) => (
                            <button
                              key={opt.label}
                              onClick={(e) => { e.stopPropagation(); setStatus(m.id, dStr, opt.key); }}
                              className="w-full px-2 py-1.5 text-left text-xs flex items-center gap-2 rounded hover:bg-white/10 text-white"
                            >
                              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: opt.color }}></span>
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
