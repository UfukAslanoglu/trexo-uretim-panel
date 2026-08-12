import StockAlertBanner from "@/components/StockAlertBanner";
import StockTable from "@/components/StockTable";

export default function StockPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Akilli Stok & Malzeme Kontrolu</h1>
        <p className="text-sm text-trexo-muted mt-1">
          Hammadde, elektronik bilesen ve yari mamul stoklari. Kullanim girisleri stoktan otomatik dusulur.
        </p>
      </div>
      <StockAlertBanner />
      <StockTable />
    </div>
  );
}
