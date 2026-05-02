"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import { getTodayStr, getCurrentTime, getInitials, getAvatarColor } from "@/lib/utils";
import type { Member, ChecklistItem, DailyLog, SosmedLink } from "@/types/database";

const SOSMED_LIST = [
  { key: "facebook", name: "Facebook", icon: "fab fa-facebook", color: "#1877f2" },
  { key: "instagram", name: "Instagram", icon: "fab fa-instagram", color: "#e4405f" },
  { key: "tiktok", name: "TikTok", icon: "fab fa-tiktok", color: "#fff" },
  { key: "youtube", name: "YouTube", icon: "fab fa-youtube", color: "#ff0000" },
  { key: "twitter", name: "Twitter / X", icon: "fab fa-twitter", color: "#1da1f2" },
  { key: "telegram", name: "Telegram", icon: "fab fa-telegram", color: "#0088cc" },
  { key: "whatsapp", name: "WhatsApp", icon: "fab fa-whatsapp", color: "#25d366" },
  { key: "blogger", name: "Blogger", icon: "fab fa-blogger", color: "#f57d00" },
  { key: "threads", name: "Threads", icon: "fas fa-at", color: "#fff" },
  { key: "pinterest", name: "Pinterest", icon: "fab fa-pinterest", color: "#bd081c" },
  { key: "prediksiid", name: "PrediksiID", icon: "fas fa-chart-bar", color: "#00d4ff" },
];

export default function LaporanPage() {
  const { session } = useAuthStore();
  const isAdmin = session?.role === "admin";
  const [tanggal, setTanggal] = useState(getTodayStr());
  const [members, setMembers] = useState<Member[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [sosmedLinks, setSosmedLinks] = useState<SosmedLink[]>([]);

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("laporan-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "checklist" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "logs" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "sosmed_links" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, [tanggal]);

  async function load() {
    const [m, c, l, s] = await Promise.all([
      supabase().from("members").select("*").eq("status", "Aktif").order("nama"),
      supabase().from("checklist").select("*").eq("tanggal", tanggal),
      supabase().from("logs").select("*").eq("tanggal", tanggal).order("created_at"),
      supabase().from("sosmed_links").select("*").eq("tanggal", tanggal),
    ]);
    setMembers(m.data || []);
    setChecklist(c.data || []);
    setLogs(l.data || []);
    setSosmedLinks(s.data || []);
  }

  function navDay(offset: number) {
    const d = new Date(tanggal);
    d.setDate(d.getDate() + offset);
    setTanggal(d.toISOString().split("T")[0]);
  }

  const siang = members.filter((m) => m.shift === "Siang");
  const malam = members.filter((m) => m.shift === "Malam");

  return (
    <DashboardLayout title="Laporan Kerjaan" subtitle="Checklist, catatan, dan unggah sosmed harian">
      <div className="glass-card p-4 mb-5 flex items-center gap-3 flex-wrap">
        <i className="fas fa-calendar-alt text-red-300"></i>
        <label className="font-bold text-red-200 text-sm">Tanggal:</label>
        <div className="flex items-center">
          <button onClick={() => navDay(-1)} className="px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-l-xl text-red-200">
            <i className="fas fa-chevron-left"></i>
          </button>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="px-3 py-2 bg-red-950/40 border-y border-red-900/40 text-white text-sm"
          />
          <button onClick={() => navDay(1)} className="px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-r-xl text-red-200">
            <i className="fas fa-chevron-right"></i>
          </button>
          <button
            onClick={() => setTanggal(getTodayStr())}
            className="ml-2 px-3 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold rounded-xl"
          >
            Hari Ini
          </button>
        </div>
      </div>

      {siang.length > 0 && (
        <div>
          <div className="text-amber-400 font-bold py-3 flex items-center gap-2">
            <i className="fas fa-sun"></i> Shift Siang
          </div>
          {siang.map((m) => (
            <MemberCard
              key={m.id}
              member={m}
              tanggal={tanggal}
              checklist={checklist.filter((c) => c.member_id === m.id)}
              logs={logs.filter((l) => l.member_id === m.id)}
              sosmedLinks={sosmedLinks.filter((s) => s.member_id === m.id)}
              onChange={load}
            />
          ))}
        </div>
      )}
      {malam.length > 0 && (
        <div>
          <div className="text-indigo-400 font-bold py-3 flex items-center gap-2">
            <i className="fas fa-moon"></i> Shift Malam
          </div>
          {malam.map((m) => (
            <MemberCard
              key={m.id}
              member={m}
              tanggal={tanggal}
              checklist={checklist.filter((c) => c.member_id === m.id)}
              logs={logs.filter((l) => l.member_id === m.id)}
              sosmedLinks={sosmedLinks.filter((s) => s.member_id === m.id)}
              onChange={load}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

function MemberCard({
  member, tanggal, checklist, logs, sosmedLinks, onChange,
}: {
  member: Member; tanggal: string;
  checklist: ChecklistItem[]; logs: DailyLog[]; sosmedLinks: SosmedLink[];
  onChange: () => void;
}) {
  const { session } = useAuthStore();
  const isAdmin = session?.role === "admin";
  const isOwn = !isAdmin && session?.memberId === member.id;
  const canEdit = isAdmin || isOwn;
  const isToday = tanggal === getTodayStr();
  const [note, setNote] = useState("");

  const jobs = member.jobdesk || [];
  const done = jobs.filter((_, i) => checklist.find((c) => c.job_index === i && c.done)).length;
  const pct = jobs.length > 0 ? Math.round((done / jobs.length) * 100) : 0;

  async function toggle(idx: number) {
    if (!canEdit || !isToday) return;
    const existing = checklist.find((c) => c.job_index === idx);
    if (existing) {
      await supabase().from("checklist").delete().eq("id", existing.id);
    } else {
      await supabase().from("checklist").insert({
        member_id: member.id,
        tanggal,
        job_index: idx,
        done: true,
        waktu: getCurrentTime(),
      });
    }
  }

  async function addNote() {
    if (!canEdit || !note.trim()) return;
    await supabase().from("logs").insert({
      member_id: member.id,
      tanggal,
      waktu: getCurrentTime(),
      pesan: note.trim(),
    });
    setNote("");
  }

  async function deleteNote(id: number) {
    if (!canEdit) return;
    await supabase().from("logs").delete().eq("id", id);
  }

  async function setLink(platform: string, idx: number, url: string) {
    if (!canEdit) return;
    const existing = sosmedLinks.find((s) => s.platform === platform && s.link_index === idx);
    if (existing) {
      if (url) await supabase().from("sosmed_links").update({ url }).eq("id", existing.id);
      else await supabase().from("sosmed_links").delete().eq("id", existing.id);
    } else if (url) {
      await supabase().from("sosmed_links").insert({
        member_id: member.id, tanggal, platform, link_index: idx, url,
      });
    }
  }

  return (
    <div className="glass-card mb-4 overflow-hidden" style={isOwn ? { borderColor: "rgba(99,102,241,0.3)" } : {}}>
      <div className="flex items-center gap-3 p-5 border-b border-white/5">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm text-white"
          style={{ background: getAvatarColor(member.nama) }}
        >
          {getInitials(member.nama)}
        </div>
        <div className="flex-1">
          <div className="font-bold text-white">
            {member.nama}
            {isOwn && <span className="ml-2 text-xs text-indigo-300">(Anda)</span>}
          </div>
          <div className="text-xs text-red-300">
            {member.jabatan} • {member.jam_kerja} • {done}/{jobs.length} jobdesk • {logs.length} catatan
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-20 h-2 bg-red-950 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: pct >= 100 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444",
              }}
            ></div>
          </div>
          <span
            className="text-base font-extrabold"
            style={{ color: pct >= 100 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444" }}
          >
            {pct}%
          </span>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <div className="text-xs uppercase font-bold text-red-300 mb-2">
            <i className="fas fa-clipboard-check text-emerald-400 mr-1"></i>
            Daftar Jobdesk ({done}/{jobs.length})
          </div>
          {jobs.length === 0 && <div className="text-sm text-red-400 italic">Tidak ada jobdesk</div>}
          {jobs.map((job, i) => {
            const isDone = checklist.find((c) => c.job_index === i && c.done);
            return (
              <div
                key={i}
                onClick={() => toggle(i)}
                className={`flex items-center gap-2 py-1.5 ${canEdit && isToday ? "cursor-pointer hover:bg-white/5 rounded px-1" : ""}`}
              >
                <i className={`fas fa-${isDone ? "check-circle text-emerald-400" : "circle text-red-900"} w-5 text-center text-sm`}></i>
                <span className={`flex-1 text-sm ${isDone ? "line-through opacity-50" : ""} text-red-100`}>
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
            Catatan Harian ({logs.length})
          </div>
          {logs.length === 0 && <div className="text-sm text-red-400 italic">Tidak ada catatan</div>}
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-2 py-1.5 border-b border-white/5 text-sm">
              <span className="text-xs text-red-400 font-bold min-w-[40px]">{log.waktu}</span>
              <span className="flex-1 text-red-100">{log.pesan}</span>
              {canEdit && (
                <button onClick={() => deleteNote(log.id)} className="text-red-400 text-xs px-1">
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>
          ))}
          {canEdit && (
            <div className="flex gap-2 mt-3">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addNote()}
                placeholder="Tulis catatan..."
                className="flex-1 px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-sm text-white"
              />
              <button onClick={addNote} className="px-4 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold rounded-lg">
                Tambah
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sosmed Section */}
      <div className="px-5 pb-5">
        <div className="text-xs uppercase font-bold text-red-300 mb-3 mt-4 pt-4 border-t border-white/5">
          <i className="fas fa-share-alt text-red-300 mr-1"></i>
          Unggah Sosial Media
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SOSMED_LIST.map((sm) => {
            const links = Array.from({ length: 8 }, (_, i) =>
              sosmedLinks.find((s) => s.platform === sm.key && s.link_index === i)?.url || ""
            );
            const filled = links.filter((l) => l).length;
            return (
              <SosmedSlot
                key={sm.key}
                sm={sm}
                links={links}
                filled={filled}
                canEdit={canEdit}
                onSet={(idx, url) => setLink(sm.key, idx, url)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SosmedSlot({
  sm, links, filled, canEdit, onSet,
}: {
  sm: { key: string; name: string; icon: string; color: string };
  links: string[]; filled: number; canEdit: boolean;
  onSet: (idx: number, url: string) => void;
}) {
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [val, setVal] = useState("");

  return (
    <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
      <div className="flex items-center gap-2 mb-2">
        <i className={sm.icon} style={{ color: sm.color, fontSize: "1rem" }}></i>
        <span className="font-bold text-white text-sm">{sm.name}</span>
        <span
          className="ml-auto text-xs font-bold"
          style={{ color: filled > 0 ? "#10b981" : "#666" }}
        >
          {filled}/8
        </span>
      </div>
      <div className="space-y-1">
        {links.map((url, i) => (
          <div key={i} className="flex items-center gap-2 px-2 py-1 bg-black/20 rounded text-xs">
            <span className="text-red-400 font-bold w-4">{i + 1}.</span>
            {editIdx === i ? (
              <input
                autoFocus
                defaultValue={url}
                onBlur={(e) => { onSet(i, e.target.value.trim()); setEditIdx(null); }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  if (e.key === "Escape") setEditIdx(null);
                }}
                className="flex-1 px-2 py-0.5 bg-red-950/60 border border-red-500 rounded text-red-300 text-xs"
                placeholder="Tempel tautan..."
              />
            ) : url ? (
              <a href={url} target="_blank" rel="noopener" className="flex-1 text-red-300 truncate hover:underline">
                {url}
              </a>
            ) : (
              <span className="flex-1 text-red-700 italic">Belum ada tautan</span>
            )}
            {canEdit && editIdx !== i && (
              <div className="flex gap-1">
                <button onClick={() => setEditIdx(i)} className="text-red-400 hover:text-white">
                  <i className={`fas fa-${url ? "pen" : "plus"} text-xs`}></i>
                </button>
                {url && (
                  <button onClick={() => onSet(i, "")} className="text-red-400 hover:text-red-300">
                    <i className="fas fa-times text-xs"></i>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
