"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LogOut, ShieldCheck } from "lucide-react";
import { adminApi } from "@/services/adminApi";
import { useAdminAuth } from "@/context/AdminAuthContext";

interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  title?: string;
}

export function AdminHeader({ onToggleSidebar, title = "CMS Dashboard" }: AdminHeaderProps) {
  const router = useRouter();
  const { user } = useAdminAuth();

  const displayName =
    user?.first_name || user?.last_name
      ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
      : user?.username || "Administrator";

  const roleBadge = user?.is_superuser ? "SuperAdmin" : user?.is_staff ? "Admin" : "Member";

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {}
    if (typeof window !== "undefined") {
      localStorage.removeItem("admin_user");
    }
    router.replace("/admin/login");
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-md text-slate-600 hover:text-gray-900 hover:bg-slate-100"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-gray-900 tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/admin/security"
          className="hidden sm:flex items-center gap-2 pl-3 py-1 pr-2 rounded-full bg-slate-50 border border-gray-200 hover:bg-blue-50/60 hover:border-blue-200 transition-colors group cursor-pointer"
          title="Manage Account Security & Password"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600 group-hover:scale-105 transition-transform" />
          <span className="text-xs font-semibold text-gray-800 group-hover:text-blue-700">
            {displayName}
          </span>
          <span className="text-[10px] text-slate-500 bg-slate-200 group-hover:bg-blue-100 group-hover:text-blue-700 px-1.5 py-0.5 rounded font-medium">
            {roleBadge}
          </span>
        </Link>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-gray-300 text-xs font-semibold text-slate-700 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors shadow-2xs"
          title="Sign out of Admin CMS"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
