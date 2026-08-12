"use client";

import { useState } from "react";

export default function NewMaterialForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "",
    name: "",
    category: "RAW_MATERIAL",
    unit: "",
    quantityOnHand: "0",
    criticalLevel: "0",
    unitCost: "",
    supplier: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        quantityOnHand: Number(form.quantityOnHand),
        criticalLevel: Number(form.criticalLevel),
        unitCost: form.unitCost ? Number(form.unitCost) : undefined,
        supplier: form.supplier || undefined,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Malzeme olusturulamadi.");
      return;
    }

    setForm({ code: "", name: "", category: "RAW_MATERIAL", unit: "", quantityOnHand: "0", criticalLevel: "0", unitCost: "", supplier: "" });
    setOpen(false);
    onCreated();
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary text-sm">
        + Yeni Malzeme Ekle
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-4 max-w-2xl">
      <h3 className="text-sm font-semibold">Yeni Malzeme</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Malzeme Kodu (SKU)</label>
          <input
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="input-field w-full"
            placeholder="EL-MOT-011"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Malzeme Adi</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Kategori</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field w-full"
          >
            <option value="RAW_MATERIAL">Hammadde</option>
            <option value="ELECTRONIC">Elektronik Bilesen</option>
            <option value="SEMI_FINISHED">Yari Mamul</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Birim</label>
          <input
            required
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="input-field w-full"
            placeholder="adet / metre / kg"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Tedarikci (opsiyonel)</label>
          <input
            value={form.supplier}
            onChange={(e) => setForm({ ...form, supplier: e.target.value })}
            className="input-field w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Baslangic Stogu</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.quantityOnHand}
            onChange={(e) => setForm({ ...form, quantityOnHand: e.target.value })}
            className="input-field w-full"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Kritik Seviye</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.criticalLevel}
            onChange={(e) => setForm({ ...form, criticalLevel: e.target.value })}
            className="input-field w-full"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Birim Maliyet (opsiyonel, TL)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.unitCost}
            onChange={(e) => setForm({ ...form, unitCost: e.target.value })}
            className="input-field w-full"
          />
        </div>
      </div>

      {error && <p className="text-sm text-trexo-danger">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn-primary text-sm">
          {submitting ? "Olusturuluyor..." : "Malzemeyi Olustur"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary text-sm">
          Vazgec
        </button>
      </div>
    </form>
  );
}
