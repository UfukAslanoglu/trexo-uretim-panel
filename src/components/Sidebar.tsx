"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import clsx from "clsx";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Genel Bakis (CEO)", icon: "grid", ceoOnly: true },
  { href: "/production", label: "Uretim Takibi", icon: "layers", ceoOnly: false },
  { href: "/stock", label: "Stok & Malzeme", icon: "box", ceoOnly: false },
  { href: "/team", label: "Ekip Yonetimi", icon: "users", ceoOnly: true },
  { href: "/employee", label: "Gorevlerim", icon: "user", ceoOnly: false },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sayfa degistiginde mobil menuyu otomatik kapat
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobil ust cubuk - sadece kucuk ekranlarda gorunur */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-trexo-panel border-b border-trexo-border">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-trexo-accent/10 border border-trexo-accent/30 flex items-center justify-center">
            <span className="text-trexo-accent font-bold text-xs">TX</span>
          </div>
          <p className="text-sm font-semibold">Trexo Inovasyon</p>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-trexo-muted hover:text-trexo-text"
          aria-label="Menuyu ac"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobilde acikken arka plani karartan katman */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          "w-72 md:w-64 shrink-0 bg-trexo-panel border-r border-trexo-border h-screen flex flex-col",
          "fixed top-0 left-0 z-50 transition-transform duration-200 md:sticky md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="px-5 py-5 border-b border-trexo-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-trexo-accent/10 border border-trexo-accent/30 flex items-center justify-center">
              <span className="text-trexo-accent font-bold text-sm">TX</span>
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Trexo Inovasyon</p>
              <p className="text-[11px] text-trexo-muted leading-tight">Uretim & Stok Paneli</p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1 text-trexo-muted hover:text-trexo-text"
            aria-label="Menuyu kapat"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.filter((item) => !item.ceoOnly || role === "CEO").map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition",
                  active
                    ? "bg-trexo-accent/10 text-trexo-accent border border-trexo-accent/30"
                    : "text-trexo-muted hover:text-trexo-text hover:bg-trexo-panel2 border border-transparent"
                )}
              >
                <NavIcon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-trexo-border">
          <Link
            href="/profile"
            className="block px-3 py-2 mb-2 rounded-lg hover:bg-trexo-panel2 transition"
          >
            <p className="text-sm font-medium truncate">{session?.user?.name}</p>
            <p className="text-[11px] text-trexo-muted">
              {role === "CEO" ? "CEO / Yonetici" : "Calisan"} &middot; Profili duzenle
            </p>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-trexo-muted hover:text-trexo-danger hover:bg-trexo-danger/10 transition"
          >
            Cikis Yap
          </button>
        </div>
      </aside>
    </>
  );
}

function NavIcon({ name }: { name: string }) {
  const common = "w-4 h-4";
  switch (name) {
    case "grid":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" />
        </svg>
      );
    case "layers":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4l8 4-8 4-8-4 8-4zm-8 8l8 4 8-4M4 16l8 4 8-4" />
        </svg>
      );
    case "box":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8l-9-5-9 5 9 5 9-5zm0 0v8l-9 5-9-5V8m18 0l-9 5m0 0L3 8" />
        </svg>
      );
    case "users":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m5-4a4 4 0 100-8 4 4 0 000 8zm6 4a4 4 0 100-8 4 4 0 000 8z" />
        </svg>
      );
    default:
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
  }
}
