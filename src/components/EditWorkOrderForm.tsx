"use client";

import { useEffect, useState } from "react";
import { WorkOrderCard } from "./ProductCard";
import { useToast } from "./ToastProvider";

type EmployeeOption = { id: string; name: string; role?: "CEO" | "EMPLOYEE" };

export default function EditWorkOrderForm({
  order,
  onSaved,
  onCancel,
}: {
  order: WorkOrderCard;
  onSaved: (updated: any) => void;
  onCancel: () => void;
}) {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    serialNumber: order.serialNumber,
    productName: order.productName,
    productType: order.productType,
    priority: order.priority,
    assignedToId: order.assignedTo?.id ?? "",
    targetDate: order.targetDate ? order.targetDate.slice(0, 10) : "",
  });

  useEffect(() => {
    fetch("/api/users")
      .then((r) => (r.ok ? r.json() : []))
      .then((users) => setEmployees(users.filter((u: any) => u.active)))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch(`/api/work-orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        assignedToId: form.assignedToId || null,
        targetDate: form.targetDate ? new Date(form.targetDate).toISOString() : null,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Guncellenemedi.");
      return;
    }

    showToast("Is emri guncellendi.", "success");
    onSaved(await res.json());
  }

  async function handleDelete() {
    if (!confirm(`"${order.serialNumber}" is emrini silmek istediginizden emin misiniz? Bu islem geri alinamaz.`)) return;
    setSubmitting(true);
    const res = await fetch(`/api/work-orders/${order.id}`, { method: "DELETE" });
    setSubmitting(false);
    if (res.ok) {
      showToast("Is emri silindi.", "success");
      onSaved({ deleted: true });
    } else {
      const data = await res.json();
      setError(data.message ?? "Silinemedi.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Seri Numarasi</label>
          <input
            required
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
            className="input-field w-full text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Urun Tipi</label>
          <input
            required
            value={form.productType}
            onChange={(e) => setForm({ ...form, productType: e.target.value })}
            className="input-field w-full text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">Urun Adi</label>
        <input
          required
          value={form.productName}
          onChange={(e) => setForm({ ...form, productName: e.target.value })}
          className="input-field w-full text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Oncelik</label>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
            className="input-field w-full text-sm"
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
            className="input-field w-full text-sm"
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
            className="input-field w-full text-sm"
          />
        </div>
      </div>

      {error && <p className="text-xs text-trexo-danger">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={submitting} className="btn-primary text-xs py-1.5">
          {submitting ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary text-xs py-1.5">
          Vazgec
        </button>
        <button type="button" onClick={handleDelete} disabled={submitting} className="btn-danger text-xs py-1.5 ml-auto">
          Is Emrini Sil
        </button>
      </div>
    </form>
  );
}
