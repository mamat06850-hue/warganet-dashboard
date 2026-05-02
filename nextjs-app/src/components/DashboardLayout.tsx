"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import Sidebar from "./Sidebar";

export default function DashboardLayout({
  title,
  subtitle,
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);

  useEffect(() => {
    if (!session) router.replace("/");
  }, [session, router]);

  if (!session) return null;

  return (
    <div id="dashboard-app" className="min-h-screen">
      <Sidebar />
      <main className="ml-[280px] p-6 md:p-8 min-h-screen relative watermark">
        <div className="relative z-10">
          <header className="flex justify-between items-center mb-8 flex-wrap gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">{title}</h2>
              {subtitle && (
                <p className="text-sm text-red-200 mt-1 font-semibold">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex gap-3 items-center">{actions}</div>}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
