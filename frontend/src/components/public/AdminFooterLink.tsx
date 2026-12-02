"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2 } from "lucide-react";

export function AdminFooterLink({ label = "Admin" }: { label?: string }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (checking) return;
    setChecking(true);

    try {
      const res = await fetch("/api/v1/auth/me/", {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (res.ok) {
        const payload = await res.json().catch(() => null);
        const user = payload?.data?.user;
        if (user && (user.is_staff || user.is_superuser)) {
          router.push("/admin");
          return;
        }
      }
    } catch {
      // Unauthenticated or unreachable session routes to login screen
    } finally {
      setChecking(false);
    }

    router.push("/admin/login");
  };

  return (
    <a
      href="/admin/login"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors rounded-md px-2 py-1 hover:bg-slate-50"
      aria-label="Administrator Panel"
    >
      {checking ? (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      ) : (
        <ShieldCheck className="w-3 h-3 text-slate-500" />
      )}
      <span>{label}</span>
    </a>
  );
}
