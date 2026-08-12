"use client";

import { createContext, useCallback, useContext, useRef, useState, ReactNode } from "react";
import clsx from "clsx";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; message: string };

type ToastContextValue = {
  showToast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // ToastProvider disinda kullanilirsa sessizce console'a dusur, uygulamayi kirmasin
    return { showToast: (msg: string) => console.warn("Toast (provider yok):", msg) };
  }
  return ctx;
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const showToast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-[calc(100%-2.5rem)] max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={clsx(
              "rounded-lg border px-4 py-3 text-sm shadow-card backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]",
              t.kind === "success" && "bg-trexo-success/10 border-trexo-success/30 text-trexo-success",
              t.kind === "error" && "bg-trexo-danger/10 border-trexo-danger/30 text-trexo-danger",
              t.kind === "info" && "bg-trexo-panel2 border-trexo-border text-trexo-text"
            )}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
