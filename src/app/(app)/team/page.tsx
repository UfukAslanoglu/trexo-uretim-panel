import TeamTable from "@/components/TeamTable";

export default function TeamPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Ekip Yonetimi</h1>
        <p className="text-sm text-trexo-muted mt-1">
          Calisan ve yonetici hesaplarini buradan olustur, duzenle veya pasife al.
        </p>
      </div>
      <TeamTable />
    </div>
  );
}
