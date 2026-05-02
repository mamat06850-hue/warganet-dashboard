"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import type { Pengumuman, PrioritasPengumuman } from "@/types/database";

export default function PengumumanPage() {
  const { session } = useAuthStore();
  const isAdmin = session?.role === "admin";
  const [items, setItems] = useState<Pengumuman[]>([]);
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [prioritas, setPrioritas] = useState<PrioritasPengumuman>("info");

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("pengumuman-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "pengumuman" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const { data } = await supabase().from("pengumuman").select("*").order("created_at", { ascending: false });
    setItems(data || []);
  }

  async function kirim() {
    if (!isAdmin || !judul.trim() || !isi.trim()) return;
    await supabase().from("pengumuman").insert({
      judul: judul.trim(),
      isi: isi.trim(),
      prioritas,
      read_by: [],
      created_by: session?.nama,
    });
    setJudul(""); setIsi(""); setPrioritas("info");
  }

  async function hapus(id: number) {
    if (!isAdmin || !confirm("Hapus pengumuman?")) return;
    await supabase().from("pengumuman").delete().eq("id", id);
  }

  async function tandaiBaca(p: Pengumuman) {
    const uid = isAdmin ? "admin" : session?.memberId;
    if (uid && !p.read_by.includes(uid)) {
      await supabase()
        .from("pengumuman")
        .update({ read_by: [...p.read_by, uid] })
        .eq("id", p.id);
    }
  }

  const COLORS = {
    info: { bg: "rgba(99,102,241,0.15)", text: "#818cf8", border: "#6366f1" },
    penting: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24", border: "#f59e0b" },
    urgent: { bg: "rgba(239,68,68,0.2)", text: "#f87171", border: "#ef4444" },
  };

  const ICONS = { info: "fa-info-circle", penting: "fa-exclamation-circle", urgent: "fa-exclamation-triangle" };

  return (
    <DashboardLayout title="Pengumuman" subtitle="Info & pengumuman dari admin">
      {isAdmin && (
        <div className="glass-card p-6 mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <i className="fas fa-bullhorn text-amber-400"></i> Kirim Pengumuman Baru
          </h3>
          <input
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Judul pengumuman..."
            className="w-full px-4 py-2.5 mb-3 rounded-xl bg-red-950/40 border border-red-900/40 text-white font-semibold"
          />
          <textarea
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            placeholder="Tulis isi pengumuman..."
            rows={3}
            className="w-full px-4 py-2.5 mb-3 rounded-xl bg-red-950/40 border border-red-900/40 text-white resize-none"
          ></textarea>
          <div className="flex items-center gap-3">
            <select
              value={prioritas}
              onChange={(e) => setPrioritas(e.target.value as PrioritasPengumuman)}
              className="px-3 py-2 rounded-xl bg-red-950/40 border border-red-900/40 text-white text-sm"
            >
              <option value="info">Info Biasa</option>
              <option value="penting">Penting</option>
              <option value="urgent">Urgent</option>
            </select>
            <button
              onClick={kirim}
              className="ml-auto px-6 py-2.5 bg-gradient-to-br from-red-500 to-red-600 text-white font-bold rounded-xl flex items-center gap-2"
            >
              <i className="fas fa-paper-plane"></i> Kirim
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {items.length === 0 && (
          <div className="text-center py-16 text-red-400">
            <i className="fas fa-bullhorn text-5xl opacity-20 mb-4 block"></i>
            <p className="font-bold">Belum ada pengumuman</p>
          </div>
        )}
        {items.map((p) => {
          const isRead = p.read_by.includes(isAdmin ? "admin" : session?.memberId || 0);
          const c = COLORS[p.prioritas];
          return (
            <div
              key={p.id}
              className="glass-card p-5"
              style={{ borderLeft: `4px solid ${c.border}` }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: c.bg, color: c.text }}
                >
                  <i className={`fas ${ICONS[p.prioritas]}`}></i>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white">
                    {p.judul}
                    {!isRead && (
                      <span className="ml-2 text-xs bg-indigo-500 px-2 py-0.5 rounded-md">
                        Baru
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-red-400 mt-1 flex items-center gap-3">
                    <span>
                      <i className="fas fa-clock mr-1"></i>
                      {new Date(p.created_at).toLocaleString("id-ID")}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md text-[0.65rem] uppercase font-bold"
                      style={{ background: c.bg, color: c.text }}
                    >
                      {p.prioritas}
                    </span>
                    {isAdmin && (
                      <span>
                        <i className="fas fa-eye mr-1"></i>
                        {p.read_by.length} dibaca
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  {!isRead && (
                    <button
                      onClick={() => tandaiBaca(p)}
                      className="text-indigo-400 hover:text-indigo-300 px-2"
                      title="Tandai dibaca"
                    >
                      <i className="fas fa-check-double"></i>
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => hapus(p.id)}
                      className="text-red-400 hover:text-red-300 px-2"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
              <div className="text-red-100 whitespace-pre-wrap pl-12">{p.isi}</div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
