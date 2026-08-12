"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import ProductCard, { WorkOrderCard } from "./ProductCard";

export default function MyTasks() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<WorkOrderCard[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!session?.user?.id) return;
    setLoading(true);
    const res = await fetch(`/api/work-orders?assignedToId=${session.user.id}`);
    if (res.ok) setOrders(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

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

  if (loading) return <p className="text-trexo-muted text-sm">Yukleniyor...</p>;

  if (orders.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-trexo-muted text-sm">Su anda size atanmis bir gorev bulunmuyor.</p>
      </div>
    );
  }

  const active = orders.filter((o) => o.stage !== "COMPLETED");
  const done = orders.filter((o) => o.stage === "COMPLETED");

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-semibold text-trexo-muted uppercase tracking-wide mb-3">
          Devam Eden Gorevler ({active.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {active.map((order) => (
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

      {done.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-trexo-muted uppercase tracking-wide mb-3">
            Tamamlanan Gorevler ({done.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {done.map((order) => (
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
      )}
    </div>
  );
}
