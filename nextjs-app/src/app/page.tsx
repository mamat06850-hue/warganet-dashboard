"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";
import type { Member } from "@/types/database";

type Mode = "admin" | "member";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const session = useAuthStore((s) => s.session);

  const [mode, setMode] = useState<Mode>("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [memberId, setMemberId] = useState("");
  const [memberPass, setMemberPass] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Auto-redirect kalau sudah login
  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  // Load anggota untuk dropdown
  useEffect(() => {
    if (mode === "member") {
      supabase()
        .from("members")
        .select("*")
        .eq("status", "Aktif")
        .order("nama")
        .then(({ data }) => setMembers(data || []));
    }
  }, [mode]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const { data, error: err } = await supabase()
      .from("admin")
      .select("*")
      .eq("username", username.trim())
      .single();

    if (err || !data || data.password !== password) {
      setError("Nama pengguna atau kata sandi salah!");
      return;
    }
    setSession({ role: "admin", nama: data.nama });
    router.push("/dashboard");
  }

  async function handleMemberLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!memberId) return setError("Pilih nama terlebih dahulu!");

    const m = members.find((x) => x.id === Number(memberId));
    if (!m || m.password !== memberPass) {
      return setError("Kata sandi salah!");
    }
    setSession({ role: "member", memberId: m.id, nama: m.nama });
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #450a0a 0%, #7f1d1d 50%, #450a0a 100%)" }}>
      <div
        className="relative z-10 p-12 rounded-3xl w-[420px] max-w-[95vw] shadow-2xl"
        style={{
          background: "rgba(127, 29, 29, 0.75)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div className="text-center mb-9">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-2xl"
            style={{
              background: "linear-gradient(135deg, #ef4444, #dc2626)",
              boxShadow: "0 8px 25px rgba(239,68,68,0.4)",
            }}
          >
            <i className="fas fa-chart-line"></i>
          </div>
          <h1
            className="text-2xl font-extrabold"
            style={{
              background: "linear-gradient(135deg, #f87171, #fbbf24)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            HALLO WARGANET
          </h1>
          <p className="text-sm text-red-200 mt-2">Masuk ke dasbor untuk melanjutkan</p>
        </div>

        {error && (
          <div className="px-3 py-2 mb-4 rounded-lg text-sm text-red-300 bg-red-500/10 border border-red-500/20 flex items-center gap-2">
            <i className="fas fa-exclamation-circle"></i> {error}
          </div>
        )}

        {mode === "admin" ? (
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <Field icon="fa-user" label="Nama Pengguna">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan nama pengguna"
                required
                className="w-full pl-10 pr-3 py-3 rounded-xl bg-red-950/60 border border-red-900/50 text-white"
              />
            </Field>
            <Field icon="fa-lock" label="Kata Sandi">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-red-950/60 border border-red-900/50 text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-red-300 text-sm"
              >
                <i className={`fas fa-${showPass ? "eye-slash" : "eye"}`}></i>
              </button>
            </Field>
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-lg"
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                boxShadow: "0 4px 15px rgba(239,68,68,0.3)",
              }}
            >
              <i className="fas fa-sign-in-alt"></i> Masuk sebagai Admin
            </button>
            <Divider />
            <button
              type="button"
              onClick={() => { setMode("member"); setError(""); }}
              className="w-full text-sm text-red-300 font-semibold py-2 hover:text-red-100"
            >
              Masuk sebagai Anggota <i className="fas fa-arrow-right text-xs"></i>
            </button>
          </form>
        ) : (
          <form onSubmit={handleMemberLogin} className="space-y-4">
            <Field icon="fa-users" label="Pilih Nama">
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                required
                className="w-full pl-10 pr-8 py-3 rounded-xl bg-red-950/60 border border-red-900/50 text-white appearance-none"
              >
                <option value="">-- Pilih Nama --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} ({m.shift})
                  </option>
                ))}
              </select>
            </Field>
            <Field icon="fa-lock" label="Kata Sandi">
              <input
                type={showPass ? "text" : "password"}
                value={memberPass}
                onChange={(e) => setMemberPass(e.target.value)}
                placeholder="Masukkan kata sandi"
                required
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-red-950/60 border border-red-900/50 text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-red-300 text-sm"
              >
                <i className={`fas fa-${showPass ? "eye-slash" : "eye"}`}></i>
              </button>
            </Field>
            <button
              type="submit"
              className="w-full py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-lg"
              style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
            >
              <i className="fas fa-sign-in-alt"></i> Masuk sebagai Anggota
            </button>
            <Divider />
            <button
              type="button"
              onClick={() => { setMode("admin"); setError(""); }}
              className="w-full text-sm text-red-300 font-semibold py-2 hover:text-red-100"
            >
              <i className="fas fa-arrow-left text-xs"></i> Masuk sebagai Admin
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-red-200 mb-2">{label}</label>
      <div className="relative">
        <i className={`fas ${icon} absolute left-3 top-1/2 -translate-y-1/2 text-red-400 text-sm`}></i>
        {children}
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-4 my-4 text-red-400 text-xs">
      <div className="flex-1 h-px bg-red-900"></div>
      <span>atau</span>
      <div className="flex-1 h-px bg-red-900"></div>
    </div>
  );
}
