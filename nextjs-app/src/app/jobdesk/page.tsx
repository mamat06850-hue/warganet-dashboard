"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import { getInitials, getAvatarColor } from "@/lib/utils";
import type { Member } from "@/types/database";

export default function JobdeskPage() {
  const isAdmin = useAuthStore((s) => s.session?.role === "admin");
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("jobdesk-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "members" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const { data } = await supabase().from("members").select("*").eq("status", "Aktif").order("nama");
    setMembers(data || []);
  }

  async function addJobdesk(memberId: number, item: string) {
    if (!isAdmin || !item.trim()) return;
    const m = members.find((x) => x.id === memberId);
    if (!m) return;
    const newJobs = [...(m.jobdesk || []), item.trim()];
    await supabase().from("members").update({ jobdesk: newJobs }).eq("id", memberId);
  }

  async function deleteJobdesk(memberId: number, idx: number) {
    if (!isAdmin) return;
    const m = members.find((x) => x.id === memberId);
    if (!m || !confirm("Hapus jobdesk ini?")) return;
    const newJobs = m.jobdesk.filter((_, i) => i !== idx);
    await supabase().from("members").update({ jobdesk: newJobs }).eq("id", memberId);
  }

  const siang = members.filter((m) => m.shift === "Siang");
  const malam = members.filter((m) => m.shift === "Malam");

  return (
    <DashboardLayout title="Jobdesk Anggota" subtitle="Daftar pekerjaan tim per shift">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ShiftCard
          title="Jobdesk Anak Siang"
          time="07.00 - 19.00"
          icon="fa-sun"
          color="#fbbf24"
          members={siang}
          isAdmin={isAdmin}
          onAdd={addJobdesk}
          onDelete={deleteJobdesk}
        />
        <ShiftCard
          title="Jobdesk Anak Malam"
          time="19.00 - 07.00"
          icon="fa-moon"
          color="#818cf8"
          members={malam}
          isAdmin={isAdmin}
          onAdd={addJobdesk}
          onDelete={deleteJobdesk}
        />
      </div>
    </DashboardLayout>
  );
}

function ShiftCard({
  title, time, icon, color, members, isAdmin, onAdd, onDelete,
}: {
  title: string; time: string; icon: string; color: string;
  members: Member[]; isAdmin: boolean;
  onAdd: (mid: number, item: string) => void;
  onDelete: (mid: number, idx: number) => void;
}) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <i className={`fas ${icon}`} style={{ color }}></i> {title}
        </h3>
        <span
          className="px-3 py-1 rounded-full text-xs font-bold"
          style={{ background: color + "30", color }}
        >
          {time}
        </span>
      </div>

      <div className="space-y-3">
        {members.map((m) => (
          <MemberJobdesk
            key={m.id}
            member={m}
            isAdmin={isAdmin}
            onAdd={(item) => onAdd(m.id, item)}
            onDelete={(idx) => onDelete(m.id, idx)}
          />
        ))}
      </div>
    </div>
  );
}

function MemberJobdesk({
  member, isAdmin, onAdd, onDelete,
}: {
  member: Member; isAdmin: boolean;
  onAdd: (item: string) => void; onDelete: (idx: number) => void;
}) {
  const [newItem, setNewItem] = useState("");

  function handleAdd() {
    if (!newItem.trim()) return;
    onAdd(newItem);
    setNewItem("");
  }

  return (
    <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-white/5">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs text-white"
          style={{ background: getAvatarColor(member.nama) }}
        >
          {getInitials(member.nama)}
        </div>
        <div>
          <div className="font-bold text-white">{member.nama}</div>
          <div className="text-xs text-red-300 font-semibold">
            {member.jabatan} • {member.jam_kerja}
          </div>
        </div>
      </div>
      <ul className="space-y-1.5">
        {(member.jobdesk || []).map((j, i) => (
          <li key={i} className="flex items-start gap-2 text-sm group">
            <span className="text-red-300 font-bold min-w-[20px]">{i + 1}.</span>
            <span className="flex-1 text-red-100">{j}</span>
            {isAdmin && (
              <button
                onClick={() => onDelete(i)}
                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 text-xs px-2"
              >
                <i className="fas fa-trash"></i>
              </button>
            )}
          </li>
        ))}
      </ul>
      {isAdmin && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Tambah jobdesk..."
            className="flex-1 px-3 py-1.5 bg-red-950/40 border border-red-900/40 rounded-lg text-xs text-white"
          />
          <button
            onClick={handleAdd}
            className="px-3 py-1.5 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold rounded-lg"
          >
            Tambah
          </button>
        </div>
      )}
    </div>
  );
}
