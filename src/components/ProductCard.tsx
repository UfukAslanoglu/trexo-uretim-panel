"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import ProgressBar from "./ProgressBar";
import EditWorkOrderForm from "./EditWorkOrderForm";
import { useToast } from "./ToastProvider";
import {
  STAGE_LABELS,
  STAGE_ORDER,
  STAGE_PROGRESS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from "@/lib/constants";

export type WorkOrderCard = {
  id: string;
  serialNumber: string;
  productName: string;
  productType: string;
  stage: keyof typeof STAGE_LABELS;
  priority: keyof typeof PRIORITY_LABELS;
  assignedTo: { id: string; name: string } | null;
  startDate: string;
  targetDate: string | null;
};

export default function ProductCard({
  order,
  onStageChange,
  onUpdated,
  onDeleted,
}: {
  order: WorkOrderCard;
  onStageChange: (id: string, newStage: string) => void;
  onUpdated?: (updated: WorkOrderCard) => void;
  onDeleted?: (id: string) => void;
}) {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<
    { id: string; fromStage: string | null; toStage: string; changedAt: string; note: string | null; changedBy: { name: string } }[]
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const isCeo = session?.user?.role === "CEO";
  const canEdit = isCeo || session?.user?.id === order.assignedTo?.id;

  const currentIndex = STAGE_ORDER.indexOf(order.stage);
  const nextStage = STAGE_ORDER[currentIndex + 1];

  const isOverdue =
    order.targetDate && new Date(order.targetDate) < new Date() && order.stage !== "COMPLETED";

  async function advanceStage() {
    if (!nextStage) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/work-orders/${order.id}/stage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toStage: nextStage }),
      });
      if (res.ok) {
        showToast(`"${order.serialNumber}" artik "${STAGE_LABELS[nextStage]}" asamasinda.`, "success");
        onStageChange(order.id, nextStage);
      } else {
        const data = await res.json();
        showToast(data.message ?? "Asama guncellenemedi.", "error");
      }
    } finally {
      setUpdating(false);
    }
  }

  async function toggleHistory() {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setShowHistory(true);
    if (history.length === 0) {
      setHistoryLoading(true);
      try {
        const res = await fetch(`/api/work-orders/${order.id}`);
        if (res.ok) {
          const data = await res.json();
          setHistory(data.stageHistory ?? []);
        }
      } finally {
        setHistoryLoading(false);
      }
    }
  }

  if (editing) {
    return (
      <EditWorkOrderForm
        order={order}
        onCancel={() => setEditing(false)}
        onSaved={(result) => {
          setEditing(false);
          if (result?.deleted) {
            onDeleted?.(order.id);
          } else {
            onUpdated?.(result);
          }
        }}
      />
    );
  }

  return (
    <div className="card p-4 hover:shadow-glow transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <span className="font-mono text-xs text-trexo-accent bg-trexo-accent/10 px-2 py-0.5 rounded border border-trexo-accent/20">
          {order.serialNumber}
        </span>
        <div className="flex items-center gap-1.5">
          <span className={clsx("badge border", PRIORITY_COLORS[order.priority])}>
            {PRIORITY_LABELS[order.priority]}
          </span>
          {isCeo && (
            <button
              onClick={() => setEditing(true)}
              className="text-trexo-muted hover:text-trexo-accent p-0.5"
              title="Duzenle"
              aria-label="Duzenle"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <h3 className="text-sm font-semibold text-trexo-text mb-0.5">{order.productName}</h3>
      <p className="text-xs text-trexo-muted mb-3">{order.productType}</p>

      <div className="mb-3">
        <ProgressBar value={STAGE_PROGRESS[order.stage]} />
      </div>

      <div className="flex items-center justify-between text-xs text-trexo-muted mb-3">
        <span className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {order.assignedTo?.name ?? "Atanmadi"}
        </span>
        <span className={clsx(isOverdue && "text-trexo-danger font-medium")}>
          {order.targetDate
            ? new Date(order.targetDate).toLocaleDateString("tr-TR")
            : "Tarih yok"}
        </span>
      </div>

      {canEdit && nextStage && (
        <button
          onClick={advanceStage}
          disabled={updating}
          className="w-full text-xs btn-secondary py-1.5 mb-2"
        >
          {updating ? "Guncelleniyor..." : `${STAGE_LABELS[nextStage]} asamasina ilerlet ->`}
        </button>
      )}

      <button
        onClick={toggleHistory}
        className="w-full text-[11px] text-trexo-muted hover:text-trexo-accent flex items-center justify-center gap-1 py-1"
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {showHistory ? "Gecmisi gizle" : "Asama gecmisini goster"}
      </button>

      {showHistory && (
        <div className="mt-2 border-t border-trexo-border pt-2 space-y-1.5">
          {historyLoading && <p className="text-[11px] text-trexo-muted">Yukleniyor...</p>}
          {!historyLoading && history.length === 0 && (
            <p className="text-[11px] text-trexo-muted">Kayit bulunamadi.</p>
          )}
          {!historyLoading &&
            history.map((h) => (
              <div key={h.id} className="text-[11px] text-trexo-muted">
                <span className="text-trexo-text">
                  {h.fromStage ? STAGE_LABELS[h.fromStage as keyof typeof STAGE_LABELS] : "Olusturuldu"}
                  {h.fromStage && " -> "}
                  {h.fromStage && STAGE_LABELS[h.toStage as keyof typeof STAGE_LABELS]}
                </span>
                <span className="block">
                  {h.changedBy.name} &middot; {new Date(h.changedAt).toLocaleString("tr-TR")}
                </span>
                {h.note && <span className="block italic">"{h.note}"</span>}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
