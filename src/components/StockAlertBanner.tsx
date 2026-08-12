"use client";

import { useEffect, useState } from "react";

type Alert = {
  id: string;
  message: string;
  level: string;
  material: { name: string; unit: string };
};

export default function StockAlertBanner() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await fetch("/api/alerts");
      if (!res.ok || !active) return;
      const data = await res.json();
      setAlerts(data);
    }
    load();
    const interval = setInterval(load, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (alerts.length === 0 || dismissed) return null;

  return (
    <div className="bg-trexo-danger/10 border border-trexo-danger/30 rounded-xl2 px-4 py-3 mb-6 flex items-start gap-3">
      <svg className="w-5 h-5 text-trexo-danger shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
      <div className="flex-1">
        <p className="text-sm font-semibold text-trexo-danger mb-1">
          {alerts.length} kritik stok uyarisi
        </p>
        <ul className="text-sm text-trexo-text/90 space-y-0.5">
          {alerts.slice(0, 4).map((a) => (
            <li key={a.id}>&bull; {a.message}</li>
          ))}
          {alerts.length > 4 && (
            <li className="text-trexo-muted">+ {alerts.length - 4} daha fazla uyari (Stok sayfasinda goruntuleyin)</li>
          )}
        </ul>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-trexo-muted hover:text-trexo-text text-sm"
        aria-label="Kapat"
      >
        &times;
      </button>
    </div>
  );
}
