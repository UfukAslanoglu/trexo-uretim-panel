"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import ProductCard, { WorkOrderCard } from "./ProductCard";
import { STAGE_LABELS, STAGE_ORDER } from "@/lib/constants";

export default function KanbanBoard() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<WorkOrderCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);

  async function loadOrders() {
    setLoading(true);
    const res = await fetch("/api/work-orders");
    if (res.ok) setOrders(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function handleStageChange(id: string, newStage: string) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, stage: newStage as WorkOrderCard["stage"] } : o))
    );
  }

  function handleUpdated(updated: any) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? { ...o, ...updated } : o)));
  }

  function handleDeleted(id: string) {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  }

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !search ||
        o.productName.toLowerCase().includes(search.toLowerCase()) ||
        o.serialNumber.toLowerCase().includes(search.toLowerCase());
      const matchesMine = !onlyMine || o.assignedTo?.id === session?.user?.id;
      return matchesSearch && matchesMine;
    });
  }, [orders, search, onlyMine, session]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Urun adi veya seri no ile ara..."
          className="input-field flex-1"
        />
        <button
          onClick={() => setOnlyMine((v) => !v)}
          className={clsx(
            "px-4 py-2 rounded-lg text-sm border transition whitespace-nowrap",
            onlyMine
              ? "bg-trexo-accent/10 text-trexo-accent border-trexo-accent/30"
              : "bg-trexo-panel2 text-trexo-muted border-trexo-border hover:text-trexo-text"
          )}
        >
          Sadece bana atananlar
        </button>
        <button onClick={loadOrders} className="btn-secondary text-sm whitespace-nowrap">
          Yenile
        </button>
      </div>

      {loading ? (
        <p className="text-trexo-muted text-sm">Yukleniyor...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {STAGE_ORDER.map((stage) => {
            const stageOrders = filtered.filter((o) => o.stage === stage);
            return (
              <div key={stage} className="min-w-0">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-trexo-muted">
                    {STAGE_LABELS[stage]}
                  </h3>
                  <span className="text-xs text-trexo-muted bg-trexo-panel2 px-1.5 py-0.5 rounded-full">
                    {stageOrders.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {stageOrders.length === 0 && (
                    <p className="text-xs text-trexo-muted/60 italic px-1">Bos</p>
                  )}
                  {stageOrders.map((order) => (
                    <ProductCard
                      key={order.id}
                      order={order}
                      onStageChange={handleStageChange}
                      onUpdated={handleUpdated}
                      onDeleted={handleDeleted}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
