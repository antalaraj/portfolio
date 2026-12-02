"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminAuthContext } from "@/context/AdminAuthContext";
import { adminApi } from "@/services/adminApi";
import { User } from "@/types";
import { Loader2 } from "lucide-react";

function isAuthorizedAdmin(user: User | null | undefined): user is User {
  return Boolean(user && (user.is_staff || user.is_superuser));
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(pathname !== "/admin/login");

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const res = await adminApi.getMe();
      const me = res?.data?.user || null;
      if (isAuthorizedAdmin(me)) {
        setUser(me);
        return me;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    if (pathname === "/admin/login") {
      return;
    }

    let cancelled = false;
    const handleUnauthorized = () => {
      if (cancelled) return;
      setUser(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("admin_user");
      }
      setCheckingAuth(true);
      router.replace(`/admin/login?next=${encodeURIComponent(pathname || "/admin")}`);
    };

    adminApi
      .getMe()
      .then((res) => {
        if (cancelled) return;
        const me = res?.data?.user || null;
        if (isAuthorizedAdmin(me)) {
          setUser(me);
          setCheckingAuth(false);
          return;
        }
        handleUnauthorized();
      })
      .catch(handleUnauthorized);

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const getPageTitle = (path: string) => {
    if (path === "/admin") return "Overview & Analytics";
    const segment = path.replace("/admin/", "");
    return segment.charAt(0).toUpperCase() + segment.slice(1) + " Management";
  };

  return (
    <AdminAuthContext.Provider value={{ user, refreshUser }}>
      <div className="min-h-screen bg-slate-50 flex">
        {/* Desktop Persistent Sidebar */}
        <div className="hidden lg:block">
          <AdminSidebar />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-64 h-full z-10">
              <AdminSidebar onCloseMobile={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Body */}
        <div className="flex-1 flex flex-col min-w-0">
          <AdminHeader
            onToggleSidebar={() => setMobileOpen(!mobileOpen)}
            title={getPageTitle(pathname)}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {checkingAuth || !user ? (
              <div className="flex flex-col items-center justify-center py-28">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
                <p className="text-sm font-medium text-slate-500">Verifying administrator session...</p>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </AdminAuthContext.Provider>
  );
}
