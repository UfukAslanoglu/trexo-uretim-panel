import { ProductionStage, Priority, MaterialCategory } from "@prisma/client";

export const STAGE_LABELS: Record<ProductionStage, string> = {
  DESIGN: "Tasarim / Ar-Ge",
  PRODUCTION: "Uretimde / Montajda",
  TESTING: "Test Ediliyor (KK)",
  PACKAGING: "Paketleme / Teslimata Hazir",
  COMPLETED: "Tamamlandi / Arsivlendi",
};

export const STAGE_ORDER: ProductionStage[] = [
  "DESIGN",
  "PRODUCTION",
  "TESTING",
  "PACKAGING",
  "COMPLETED",
];

export const STAGE_COLORS: Record<ProductionStage, string> = {
  DESIGN: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  PRODUCTION: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  TESTING: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  PACKAGING: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

export const STAGE_PROGRESS: Record<ProductionStage, number> = {
  DESIGN: 10,
  PRODUCTION: 40,
  TESTING: 70,
  PACKAGING: 90,
  COMPLETED: 100,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Dusuk",
  NORMAL: "Normal",
  HIGH: "Yuksek",
  URGENT: "Acil",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: "bg-trexo-panel2 text-trexo-muted border-trexo-border",
  NORMAL: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  HIGH: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  URGENT: "bg-red-500/15 text-red-400 border-red-500/30",
};

export const MATERIAL_CATEGORY_LABELS: Record<MaterialCategory, string> = {
  RAW_MATERIAL: "Hammadde",
  ELECTRONIC: "Elektronik Bilesen",
  SEMI_FINISHED: "Yari Mamul",
};
