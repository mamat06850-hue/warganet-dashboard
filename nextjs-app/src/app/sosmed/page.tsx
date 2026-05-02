"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import type { SosmedAkun } from "@/types/database";

const PLATFORMS: Record<string, { icon: string; color: string }> = {
  Facebook: { icon: "fab fa-facebook", color: "#1877f2" },
  Instagram: { icon: "fab fa-instagram", color: "#e4405f" },
  TikTok: { icon: "fab fa-tiktok", color: "#fff" },
  YouTube: { icon: "fab fa-youtube", color: "#ff0000" },
  Twitter: { icon: "fab fa-twitter", color: "#1da1f2" },
  Telegram: { icon: "fab fa-telegram", color: "#0088cc" },
  WhatsApp: { icon: "fab fa-whatsapp", color: "#25d366" },
  Blogger: { icon: "fab fa-blogger", color: "#f57d00" },
  Threads: { icon: "fas fa-at", color: "#fff" },
  Pinterest: { icon: "fab fa-pinterest", color: "#bd081c" },
  PrediksiID: { icon: "fas fa-chart-bar", color: "#00d4ff" },
};

export default function SosmedPage() {
  const { session } = useAuthStore();
  const isAdmin = session?.role === "admin";
  const [items, setItems] = useState<SosmedAkun[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    platform: "Facebook", username: "", link: "", email: "", password: "", keterangan: "",
  });
  const [showPass, setShowPass] = useState<Record<number, boolean>>({});

  useEffect(() => {
    load();
    const ch = supabase()
      .channel("sosmed-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "sosmed_akun" }, load)
      .subscribe();
    return () => { supabase().removeChannel(ch); };
  }, []);

  async function load() {
    const { data } = await supabase().from("sosmed_akun").select("*").order("platform");
    setItems(data || []);
  }

  function openForm(item?: SosmedAkun) {
    if (item) {
      setEditId(item.id);
      setForm({
        platform: item.platform,
        username: item.username,
        link: item.link || "",
        email: item.email || "",
        password: item.password || "",
        keterangan: item.keterangan || "",
      });
    } else {
      setEditId(null);
      setForm({ platform: "Facebook", username: "", link: "", email: "", password: "", keterangan: "" });
    }
    setShowForm(true);
  }

  async function save() {
    const data = {
      ...form,
      created_by: isAdmin ? "admin" : String(session?.memberId),
      created_by_name: session?.nama,
    };
    if (editId) {
      await supabase().from("sosmed_akun").update(data).eq("id", editId);
    } else {
      await supabase().from("sosmed_akun").insert(data);
    }
    setShowForm(false);
  }

  async function hapus(id: number, createdBy: string | null) {
    const ownerId = isAdmin ? "admin" : String(session?.memberId);
    if (!isAdmin && createdBy !== ownerId) {
      alert("Anda hanya bisa hapus akun milik Anda!");
      return;
    }
    if (!confirm("Hapus akun ini?")) return;
    await supabase().from("sosmed_akun").delete().eq("id", id);
  }

  const grouped = items.reduce<Record<string, SosmedAkun[]>>((acc, item) => {
    if (!acc[item.platform]) acc[item.platform] = [];
    acc[item.platform].push(item);
    return acc;
  }, {});

  return (
    <DashboardLayout
      title="Akun Sosial Media"
      subtitle="Kelola semua akun sosial media tim"
      actions={
        <button
          onClick={() => openForm()}
          className="px-4 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white font-bold rounded-xl flex items-center gap-2"
        >
          <i className="fas fa-plus"></i> Tambah Akun
        </button>
      }
    >
      {Object.keys(grouped).length === 0 && (
        <div className="text-center py-16 text-red-400">
          <i className="fas fa-share-alt text-5xl opacity-20 mb-4 block"></i>
          <p className="font-bold">Belum ada akun sosial media</p>
        </div>
      )}

      {Object.entries(grouped).map(([platform, accs]) => {
        const p = PLATFORMS[platform] || { icon: "fas fa-globe", color: "#94a3b8" };
        return (
          <div key={platform} className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <i className={p.icon} style={{ color: p.color, fontSize: "1.1rem" }}></i>
              <span className="font-bold text-white">{platform}</span>
              <span className="text-xs text-red-400 font-bold">{accs.length} akun</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {accs.map((a) => (
                <div key={a.id} className="glass-card p-5">
                  <div className="flex items-center gap-3 pb-3 mb-3 border-b border-white/5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-lg bg-white/5"
                      style={{ color: p.color }}
                    >
                      <i className={p.icon}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white">{a.platform}</div>
                      <div className="text-sm text-red-300 truncate">{a.username}</div>
                      {a.created_by_name && (
                        <div className="text-[0.65rem] text-red-500 mt-0.5">
                          Dibuat oleh: {a.created_by_name}
                        </div>
                      )}
                    </div>
                    {(isAdmin || a.created_by === String(session?.memberId)) && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => openForm(a)}
                          className="text-red-400 hover:text-white p-1"
                        >
                          <i className="fas fa-pen text-xs"></i>
                        </button>
                        <button
                          onClick={() => hapus(a.id, a.created_by)}
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <i className="fas fa-trash text-xs"></i>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-sm space-y-2">
                    {a.link && (
                      <Row label="Tautan">
                        <a href={a.link} target="_blank" rel="noopener" className="text-red-300 underline">
                          {a.link.length > 30 ? a.link.substring(0, 30) + "..." : a.link}
                        </a>
                      </Row>
                    )}
                    {a.email && <Row label="Email">{a.email}</Row>}
                    {a.password && (
                      <Row label="Kata Sandi">
                        <span className="flex items-center gap-2">
                          <span>{showPass[a.id] ? a.password : "••••••••"}</span>
                          <button
                            onClick={() => setShowPass({ ...showPass, [a.id]: !showPass[a.id] })}
                            className="text-red-400 text-xs"
                          >
                            <i className={`fas fa-${showPass[a.id] ? "eye-slash" : "eye"}`}></i>
                          </button>
                        </span>
                      </Row>
                    )}
                    {a.keterangan && <Row label="Catatan">{a.keterangan}</Row>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur flex items-center justify-center p-4"
          onClick={() => setShowForm(false)}>
          <div
            className="glass-card p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            style={{ background: "rgba(127,29,29,0.95)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-5">
              <i className="fas fa-share-alt mr-2"></i>
              {editId ? "Edit Akun" : "Tambah Akun"}
            </h3>
            <div className="space-y-3">
              <Input label="Platform" value={form.platform} onChange={(v) => setForm({ ...form, platform: v })} as="select" options={Object.keys(PLATFORMS)} />
              <Input label="Nama Akun" value={form.username} onChange={(v) => setForm({ ...form, username: v })} placeholder="@coloknet_official" />
              <Input label="Tautan Profil" value={form.link} onChange={(v) => setForm({ ...form, link: v })} placeholder="https://instagram.com/..." />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Email / HP" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
                <Input label="Kata Sandi" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
              </div>
              <Input label="Keterangan" value={form.keterangan} onChange={(v) => setForm({ ...form, keterangan: v })} as="textarea" />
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 border-b border-white/5">
      <span className="text-red-300 text-xs">{label}</span>
      <span className="text-white text-right truncate">{children}</span>
    </div>
  );
}

function Input({
  label, value, onChange, placeholder, as, options,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  as?: "select" | "textarea"; options?: string[];
}) {
  const cls = "w-full px-3 py-2 bg-red-950/40 border border-red-900/40 rounded-lg text-white text-sm";
  return (
    <div>
      <label className="block text-xs font-bold text-red-200 mb-1">{label}</label>
      {as === "select" ? (
        <select value={value} onChange={(e) => onChange(e.target.value)} className={cls}>
          {options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : as === "textarea" ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={2} placeholder={placeholder} className={cls + " resize-none"} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cls} />
      )}
    </div>
  );
}
