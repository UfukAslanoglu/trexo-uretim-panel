"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./ToastProvider";

type EmployeeOption = { id: string; name: string; role?: "CEO" | "EMPLOYEE" };

export default function NewWorkOrderForm({ employees }: { employees: EmployeeOption[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    serialNumber: "",
    productName: "",
    productType: "",
    priority: "NORMAL",
    assignedToId: "",
    targetDate: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/work-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        assignedToId: form.assignedToId || undefined,
        targetDate: form.targetDate ? new Date(form.targetDate).toISOString() : undefined,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Is emri olusturulamadi.");
      return;
    }

    setForm({ serialNumber: "", productName: "", productType: "", priority: "NORMAL", assignedToId: "", targetDate: "" });
    setOpen(false);
    showToast("Is emri olusturuldu.", "success");
    router.refresh();
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary text-sm">
        + Yeni Is Emri Ac
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-4 max-w-xl">
      <h3 className="text-sm font-semibold">Yeni Is Emri</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Seri Numarasi</label>
          <input
            required
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
            className="input-field w-full"
            placeholder="TRX-RIG-0044"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Urun Tipi</label>
          <input
            required
            value={form.productType}
            onChange={(e) => setForm({ ...form, productType: e.target.value })}
            className="input-field w-full"
            placeholder="Rig / Kamera Kafa Sistemi"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">Urun Adi</label>
        <input
          required
          value={form.productName}
          onChange={(e) => setForm({ ...form, productName: e.target.value })}
          className="input-field w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Oncelik</label>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="input-field w-full"
          >
            <option value="LOW">Dusuk</option>
            <option value="NORMAL">Normal</option>
            <option value="HIGH">Yuksek</option>
            <option value="URGENT">Acil</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Sorumlu</label>
          <select
            value={form.assignedToId}
            onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
            className="input-field w-full"
          >
            <option value="">Atanmadi</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
                {emp.role === "CEO" ? " (CEO)" : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Hedef Tarih</label>
          <input
            type="date"
            value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
            className="input-field w-full"
          />
        </div>
      </div>

      {employees.length === 0 && (
        <p className="text-xs text-trexo-warn">
          Henuz aktif calisan yok. "Ekip Yonetimi" sayfasindan calisan ekleyebilirsin; is emrini yine de sorumlu atamadan olusturabilirsin.
        </p>
      )}

      {error && <p className="text-sm text-trexo-danger">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn-primary text-sm">
          {submitting ? "Olusturuluyor..." : "Is Emrini Olustur"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary text-sm">
          Vazgec
        </button>
      </div>
    </form>
  );
}
