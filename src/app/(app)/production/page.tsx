import StockAlertBanner from "@/components/StockAlertBanner";
import KanbanBoard from "@/components/KanbanBoard";

export default function ProductionPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Uretim Sureci Takibi</h1>
        <p className="text-sm text-trexo-muted mt-1">
          Tum urunlerin uretim asamalari, sorumlulari ve teslim tarihleri.
        </p>
      </div>
      <StockAlertBanner />
      <KanbanBoard />
    </div>
  );
}
