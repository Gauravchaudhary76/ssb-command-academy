"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShieldCheck,
  Mic,
  Brain,
  Users,
  BookOpen,
  BarChart3,
  CalendarCheck,
  UserCog,
  Flame,
  LogOut,
  Menu,
  X,
  Compass,
  ClipboardList,
} from "lucide-react";
import { UserProfile } from "@/types/ssb";

const NAV_ITEMS = [
  { href: "/", label: "Command Dashboard", icon: LayoutDashboard },
  { href: "/academy", label: "5-Day SSB Process", icon: Compass },
  { href: "/interview", label: "AI Interview Simulator", icon: Mic },
  { href: "/practice", label: "Practice & Mock Centre", icon: ClipboardList },
  { href: "/personality", label: "Personality & Comm Lab", icon: Users },
  { href: "/knowledge", label: "Defence Knowledge", icon: BookOpen },
  { href: "/analytics", label: "AI Analytics", icon: BarChart3 },
  { href: "/study-plan", label: "Personalized Study Plan", icon: CalendarCheck },
  { href: "/profile", label: "PIQ & Settings", icon: UserCog },
];

export function AppShell({
  user,
  aiProviderLabel = "Adaptive IO Engine",
  children,
}: {
  user: UserProfile;
  aiProviderLabel?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.refresh();
    window.location.href = "/";
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0a101b] border-r border-slate-800/80 px-4 py-5">
      <div>
        <div className="mb-6 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8da668]/40 bg-[#141f18] text-[#8da668]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-wide text-[#f2f4ef]">
              VANGUARD SSB
            </p>
            <p className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
              Officer Prep Academy
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "border border-[#8da668]/40 bg-[#162019] text-[#f2f4ef]"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#8da668]" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        <div className="rounded-xl border border-slate-800 bg-[#0f1726] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Entry Track</span>
            <span className="rounded bg-[#6f8550]/20 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-[#9fb87a]">
              {user.entryType}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs font-medium text-slate-200">
            {user.targetBoard}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Level: {user.prepLevel}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070b12] text-[#f2f4ef] tactical-grid">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64">{sidebarContent}</div>
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute right-4 top-4 z-20 rounded-lg bg-slate-900 p-2 text-slate-200"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#080d16]/90 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs text-slate-400">Cadet Command</p>
              <p className="font-display text-sm font-semibold text-slate-100">
                {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-xs text-slate-300 sm:inline-flex">
              <Brain className="h-3.5 w-3.5 text-[#8da668]" />
              {aiProviderLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d1ab56]/30 bg-[#1e1a10] px-3 py-1 text-xs font-medium text-[#e2c275]">
              <Flame className="h-3.5 w-3.5" />
              {user.streakCount}d Streak
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
