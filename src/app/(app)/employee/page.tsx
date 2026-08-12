import StockAlertBanner from "@/components/StockAlertBanner";
import MyTasks from "@/components/MyTasks";

export default function EmployeePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Gorevlerim</h1>
        <p className="text-sm text-trexo-muted mt-1">
          Size atanan urunler ve uretim asamalari. Malzeme kullanimini "Stok & Malzeme" sayfasindan girebilirsiniz.
        </p>
      </div>
      <StockAlertBanner />
      <MyTasks />
    </div>
  );
}
