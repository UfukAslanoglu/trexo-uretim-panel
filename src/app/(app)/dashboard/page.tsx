import { prisma } from "@/lib/prisma";
import StockAlertBanner from "@/components/StockAlertBanner";
import NewWorkOrderForm from "@/components/NewWorkOrderForm";
import { STAGE_LABELS } from "@/lib/constants";

export default async function DashboardPage() {
  const [workOrders, materials, employees, assignableUsers] = await Promise.all([
    prisma.workOrder.findMany({
      include: { assignedTo: { select: { id: true, name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.material.findMany({ where: { active: true } }),
    // Sadece calisanlar - "Calisan Performansi" tablosu icin
    prisma.user.findMany({ where: { role: "EMPLOYEE", active: true }, select: { id: true, name: true } }),
    // CEO dahil TUM aktif kullanicilar - is emri atama listesi icin (CEO kendine de atayabilsin)
    prisma.user.findMany({ where: { active: true }, orderBy: { role: "asc" }, select: { id: true, name: true, role: true } }),
  ]);

  const activeOrders = workOrders.filter((o) => o.stage !== "COMPLETED");
  const inProduction = workOrders.filter((o) => o.stage === "PRODUCTION").length;
  const overdue = workOrders.filter(
    (o) => o.targetDate && o.targetDate < new Date() && o.stage !== "COMPLETED"
  ).length;
  const criticalMaterials = materials.filter(
    (m) => Number(m.quantityOnHand) <= Number(m.criticalLevel)
  ).length;

  const performance = employees.map((emp) => {
    const assigned = workOrders.filter((o) => o.assignedToId === emp.id);
    return {
      ...emp,
      total: assigned.length,
      completed: assigned.filter((o) => o.stage === "COMPLETED").length,
      inProgress: assigned.filter((o) => o.stage !== "COMPLETED").length,
    };
  });

  const stats = [
    { label: "Aktif Is Emri", value: activeOrders.length, accent: "text-trexo-accent" },
    { label: "Uretimde / Montajda", value: inProduction, accent: "text-trexo-accent2" },
    { label: "Gecikmis Teslimat", value: overdue, accent: "text-trexo-danger" },
    { label: "Kritik Stok Kalemi", value: criticalMaterials, accent: "text-trexo-warn" },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">CEO Genel Bakis</h1>
          <p className="text-sm text-trexo-muted mt-1">
            Trexo Inovasyon uretim ve stok operasyonlarina genel bakis.
          </p>
        </div>
        <NewWorkOrderForm employees={assignableUsers} />
      </div>

      <StockAlertBanner />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs text-trexo-muted mb-1">{s.label}</p>
            <p className={`text-3xl font-semibold ${s.accent}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Calisan Performansi</h2>
          <div className="space-y-3">
            {performance.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <span>{p.name}</span>
                <span className="text-trexo-muted">
                  <span className="text-trexo-success">{p.completed} tamamlandi</span>
                  {" / "}
                  <span className="text-trexo-accent2">{p.inProgress} devam ediyor</span>
                </span>
              </div>
            ))}
            {performance.length === 0 && (
              <p className="text-sm text-trexo-muted">
                Henuz aktif calisan yok. "Ekip Yonetimi" sayfasindan ekleyebilirsin.
              </p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Son Guncellenen Is Emirleri</h2>
          <div className="space-y-3">
            {workOrders.slice(0, 6).map((o) => (
              <div key={o.id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-mono text-xs text-trexo-accent mr-2">{o.serialNumber}</span>
                  <span>{o.productName}</span>
                </div>
                <span className="text-trexo-muted text-xs">{STAGE_LABELS[o.stage]}</span>
              </div>
            ))}
            {workOrders.length === 0 && (
              <p className="text-sm text-trexo-muted">Henuz is emri yok. Yukaridan yeni bir tane acabilirsin.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
