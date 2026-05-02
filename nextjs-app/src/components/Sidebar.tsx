"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { supabase } from "@/lib/supabase/client";
import { getInitials, getAvatarColor, cn } from "@/lib/utils";
import type { Member } from "@/types/database";

interface NavLink {
  href: string;
  icon: string;
  label: string;
  adminOnly?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { href: "/dashboard", icon: "fa-th-large", label: "Dashboard" },
  { href: "/jobdesk", icon: "fa-briefcase", label: "Jobdesk Anggota" },
  { href: "/aktivitas", icon: "fa-eye", label: "Aktivitas Anggota", adminOnly: true },
  { href: "/laporan", icon: "fa-file-alt", label: "Laporan Kerjaan" },
  { href: "/sosmed", icon: "fa-share-alt", label: "Akun Sosial Media" },
  { href: "/pengumuman", icon: "fa-bullhorn", label: "Pengumuman" },
  { href: "/kehadiran", icon: "fa-calendar-check", label: "Kehadiran" },
  { href: "/performa", icon: "fa-chart-bar", label: "Performa Anggota" },
  { href: "/tugas", icon: "fa-tasks", label: "Data Tugas" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuthStore();
  const { brightness, setBrightness } = useThemeStore();
  const [members, setMembers] = useState<Member[]>([]);
  const [memberMenuOpen, setMemberMenuOpen] = useState(true);

  const isAdmin = session?.role === "admin";

  useEffect(() => {
    if (isAdmin) {
      supabase()
        .from("members")
        .select("*")
        .order("nama")
        .then(({ data }) => setMembers(data || []));
    }
  }, [isAdmin]);

  function handleLogout() {
    if (!confirm("Yakin ingin keluar?")) return;
    logout();
    router.push("/");
  }

  const links = NAV_LINKS.filter((l) => !l.adminOnly || isAdmin);

  return (
    <aside
      className="fixed left-0 top-0 w-[280px] h-screen z-50 flex flex-col overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #450a0a 0%, #1c0404 100%)",
        borderRight: "1px solid #991b1b",
      }}
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <h1
          className="text-xl font-bold flex items-center gap-2"
          style={{
            background: "linear-gradient(135deg, #f87171, #fbbf24)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          <i className="fas fa-chart-line"></i> HALLO WARGANET
        </h1>
        <p className="text-[0.7rem] text-red-900 mt-1">Dasbor Manajemen</p>
      </div>

      {/* Profil */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-white"
            style={{
              background: isAdmin
                ? "linear-gradient(135deg, #ef4444, #dc2626)"
                : "linear-gradient(135deg, #10b981, #059669)",
            }}
          >
            {getInitials(session?.nama || "AD")}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm text-white truncate">{session?.nama}</div>
            <div className="text-[0.7rem] text-red-300 font-semibold flex items-center gap-1">
              <i className="fas fa-shield-alt text-[0.6rem]"></i>{" "}
              {isAdmin ? "Admin" : "Anggota"}
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {links.map((l, i) => {
          // Untuk Anggota Tim — tampilkan list di admin
          if (i === 1 && isAdmin) {
            return (
              <div key="anggota-group">
                <button
                  onClick={() => setMemberMenuOpen(!memberMenuOpen)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/10"
                >
                  <i className="fas fa-users w-5"></i>
                  <span>Anggota Tim</span>
                  <span className="ml-auto text-xs bg-red-900 px-2 py-0.5 rounded-full">
                    {members.filter((m) => m.status === "Aktif").length}
                  </span>
                  <i
                    className={cn(
                      "fas fa-chevron-down text-xs transition-transform",
                      memberMenuOpen && "rotate-180"
                    )}
                  ></i>
                </button>
                {memberMenuOpen && (
                  <div className="pl-2 mt-1 space-y-1 max-h-[260px] overflow-y-auto">
                    {members.map((m) => (
                      <Link
                        key={m.id}
                        href={`/anggota/${m.id}`}
                        className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg hover:bg-white/5"
                      >
                        <div
                          className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-[0.65rem] text-white"
                          style={{ background: getAvatarColor(m.nama) }}
                        >
                          {getInitials(m.nama)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-white truncate">{m.nama}</div>
                          <div className="text-red-400 text-[0.65rem]">
                            {m.jam_kerja || m.jabatan}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                <NavItem link={l} active={pathname === l.href} />
              </div>
            );
          }
          return <NavItem key={l.href} link={l} active={pathname === l.href} />;
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
          <p className="text-[0.7rem] text-red-300 font-semibold">HALLO WARGANET v4.0</p>
          <p className="text-[0.65rem] text-red-400 mt-1">
            Masuk sebagai {session?.nama}
          </p>
        </div>

        {/* Brightness control - admin only */}
        {isAdmin && (
          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-2 text-red-200">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <i className="fas fa-sun"></i> Pencahayaan
              </span>
              <span className="text-xs font-bold">{brightness}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="130"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full"
            />
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full px-4 py-2.5 border border-red-500/20 text-red-400 rounded-xl text-sm font-semibold hover:bg-red-500/10 flex items-center gap-2.5"
        >
          <i className="fas fa-sign-out-alt"></i> Keluar
        </button>
      </div>
    </aside>
  );
}

function NavItem({ link, active }: { link: NavLink; active: boolean }) {
  return (
    <Link
      href={link.href}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
        active
          ? "bg-red-500/15 text-red-300"
          : "text-red-200 hover:bg-red-500/10 hover:text-red-100"
      )}
    >
      <i className={cn("fas", link.icon, "w-5 text-center")}></i> {link.label}
    </Link>
  );
}
