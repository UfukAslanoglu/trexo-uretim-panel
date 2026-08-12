"use client";

import { Fragment, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import { MATERIAL_CATEGORY_LABELS } from "@/lib/constants";
import NewMaterialForm from "./NewMaterialForm";
import { useToast } from "./ToastProvider";

type Material = {
  id: string;
  code: string;
  name: string;
  category: keyof typeof MATERIAL_CATEGORY_LABELS;
  unit: string;
  quantityOnHand: string;
  criticalLevel: string;
  unitCost: string | null;
  supplier: string | null;
  active: boolean;
  isCritical: boolean;
};

type WorkOrderOption = { id: string; serialNumber: string; productName: string };

export default function StockTable() {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const isCeo = session?.user?.role === "CEO";

  const [materials, setMaterials] = useState<Material[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrderOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "CRITICAL" | "ARCHIVED">("ALL");
  const [activeForm, setActiveForm] = useState<{ materialId: string; mode: "IN" | "OUT" } | null>(null);
  const [qty, setQty] = useState("");
  const [woId, setWoId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", criticalLevel: "", unitCost: "", supplier: "" });

  async function loadData() {
    setLoading(true);
    const [mRes, wRes] = await Promise.all([
      fetch("/api/materials?includeArchived=1"),
      fetch("/api/work-orders"),
    ]);
    if (mRes.ok) setMaterials(await mRes.json());
    if (wRes.ok) setWorkOrders(await wRes.json());
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function submitMovement() {
    if (!activeForm || !qty) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/materials/usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId: activeForm.materialId,
          type: activeForm.mode,
          quantity: Number(qty),
          workOrderId: activeForm.mode === "OUT" && woId ? woId : undefined,
        }),
      });
      if (res.ok) {
        showToast(activeForm.mode === "OUT" ? "Malzeme kullanimi kaydedildi, stok guncellendi." : "Stok girisi kaydedildi.", "success");
        setActiveForm(null);
        setQty("");
        setWoId("");
        await loadData();
      } else {
        const data = await res.json();
        showToast(data.message ?? "Islem basarisiz.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(m: Material) {
    setEditingId(m.id);
    setEditForm({
      name: m.name,
      criticalLevel: m.criticalLevel,
      unitCost: m.unitCost ?? "",
      supplier: m.supplier ?? "",
    });
  }

  async function saveEdit(id: string) {
    setSubmitting(true);
    const res = await fetch(`/api/materials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editForm.name,
        criticalLevel: Number(editForm.criticalLevel),
        unitCost: editForm.unitCost ? Number(editForm.unitCost) : null,
        supplier: editForm.supplier || null,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      showToast("Malzeme guncellendi.", "success");
      setEditingId(null);
      loadData();
    } else {
      const data = await res.json();
      showToast(data.message ?? "Guncellenemedi.", "error");
    }
  }

  async function archiveMaterial(m: Material) {
    if (!confirm(`"${m.name}" malzemesini arsivlemek istiyor musunuz? Gecmis stok hareketleri korunur, listede gorunmez.`)) return;
    const res = await fetch(`/api/materials/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(`"${m.name}" arsivlendi.`, "success");
      loadData();
    } else {
      const data = await res.json();
      showToast(data.message ?? "Islem basarisiz.", "error");
    }
  }

  async function restoreMaterial(m: Material) {
    const res = await fetch(`/api/materials/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: true }),
    });
    if (res.ok) {
      showToast(`"${m.name}" tekrar aktif edildi.`, "success");
      loadData();
    } else {
      showToast("Islem basarisiz.", "error");
    }
  }

  const visible = materials.filter((m) => {
    if (filter === "ARCHIVED") return !m.active;
    if (!m.active) return false;
    if (filter === "CRITICAL") return m.isCritical;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          onClick={() => setFilter("ALL")}
          className={clsx(
            "px-4 py-2 rounded-lg text-sm border transition",
            filter === "ALL"
              ? "bg-trexo-accent/10 text-trexo-accent border-trexo-accent/30"
              : "bg-trexo-panel2 text-trexo-muted border-trexo-border"
          )}
        >
          Tumu ({materials.filter((m) => m.active).length})
        </button>
        <button
          onClick={() => setFilter("CRITICAL")}
          className={clsx(
            "px-4 py-2 rounded-lg text-sm border transition",
            filter === "CRITICAL"
              ? "bg-trexo-danger/10 text-trexo-danger border-trexo-danger/30"
              : "bg-trexo-panel2 text-trexo-muted border-trexo-border"
          )}
        >
          Kritik Seviyede ({materials.filter((m) => m.active && m.isCritical).length})
        </button>
        {isCeo && (
          <button
            onClick={() => setFilter("ARCHIVED")}
            className={clsx(
              "px-4 py-2 rounded-lg text-sm border transition",
              filter === "ARCHIVED"
                ? "bg-trexo-warn/10 text-trexo-warn border-trexo-warn/30"
                : "bg-trexo-panel2 text-trexo-muted border-trexo-border"
            )}
          >
            Arsivlenenler ({materials.filter((m) => !m.active).length})
          </button>
        )}
        {isCeo && <div className="ml-auto"><NewMaterialForm onCreated={() => { showToast("Malzeme eklendi.", "success"); loadData(); }} /></div>}
      </div>

      {loading ? (
        <p className="text-trexo-muted text-sm">Yukleniyor...</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-trexo-muted uppercase border-b border-trexo-border">
                <th className="px-4 py-3 font-medium">Kod</th>
                <th className="px-4 py-3 font-medium">Malzeme</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Stok</th>
                <th className="px-4 py-3 font-medium">Kritik Seviye</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium text-right">Islem</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <Fragment key={m.id}>
                  <tr className="border-b border-trexo-border/60 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-trexo-accent">{m.code}</td>
                    <td className="px-4 py-3">
                      {m.name}
                      {m.supplier && <span className="block text-[11px] text-trexo-muted">{m.supplier}</span>}
                    </td>
                    <td className="px-4 py-3 text-trexo-muted">{MATERIAL_CATEGORY_LABELS[m.category]}</td>
                    <td className="px-4 py-3">
                      {m.quantityOnHand} {m.unit}
                    </td>
                    <td className="px-4 py-3 text-trexo-muted">
                      {m.criticalLevel} {m.unit}
                    </td>
                    <td className="px-4 py-3">
                      {!m.active ? (
                        <span className="badge bg-trexo-muted/15 text-trexo-muted border border-trexo-border">
                          Arsivlendi
                        </span>
                      ) : m.isCritical ? (
                        <span className="badge bg-trexo-danger/15 text-trexo-danger border border-trexo-danger/30">
                          Kritik
                        </span>
                      ) : (
                        <span className="badge bg-trexo-success/15 text-trexo-success border border-trexo-success/30">
                          Yeterli
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {m.active ? (
                        <>
                          <button
                            className="text-xs text-trexo-accent2 hover:underline"
                            onClick={() => setActiveForm({ materialId: m.id, mode: "OUT" })}
                          >
                            Kullanim Gir
                          </button>
                          {isCeo && (
                            <>
                              <button
                                className="text-xs text-trexo-success hover:underline"
                                onClick={() => setActiveForm({ materialId: m.id, mode: "IN" })}
                              >
                                Stok Girisi
                              </button>
                              <button className="text-xs text-trexo-muted hover:underline" onClick={() => startEdit(m)}>
                                Duzenle
                              </button>
                              <button className="text-xs text-trexo-danger hover:underline" onClick={() => archiveMaterial(m)}>
                                Arsivle
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        isCeo && (
                          <button className="text-xs text-trexo-success hover:underline" onClick={() => restoreMaterial(m)}>
                            Geri Getir
                          </button>
                        )
                      )}
                    </td>
                  </tr>

                  {activeForm?.materialId === m.id && (
                    <tr className="bg-trexo-panel2/60">
                      <td colSpan={7} className="px-4 py-3">
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">
                              {activeForm.mode === "OUT" ? "Kullanilan Miktar" : "Eklenecek Miktar"}
                            </label>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={qty}
                              onChange={(e) => setQty(e.target.value)}
                              className="input-field w-32"
                              placeholder={m.unit}
                            />
                          </div>
                          {activeForm.mode === "OUT" && (
                            <div>
                              <label className="block text-[11px] text-trexo-muted mb-1">Is Emri (opsiyonel)</label>
                              <select
                                value={woId}
                                onChange={(e) => setWoId(e.target.value)}
                                className="input-field w-64"
                              >
                                <option value="">Secilmedi</option>
                                {workOrders.map((wo) => (
                                  <option key={wo.id} value={wo.id}>
                                    {wo.serialNumber} - {wo.productName}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                          <button onClick={submitMovement} disabled={submitting || !qty} className="btn-primary text-xs py-2">
                            {submitting ? "Kaydediliyor..." : "Kaydet"}
                          </button>
                          <button
                            onClick={() => {
                              setActiveForm(null);
                              setQty("");
                              setWoId("");
                            }}
                            className="btn-secondary text-xs py-2"
                          >
                            Vazgec
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}

                  {editingId === m.id && (
                    <tr className="bg-trexo-panel2/60">
                      <td colSpan={7} className="px-4 py-3">
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Malzeme Adi</label>
                            <input
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="input-field w-56"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Kritik Seviye</label>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={editForm.criticalLevel}
                              onChange={(e) => setEditForm({ ...editForm, criticalLevel: e.target.value })}
                              className="input-field w-32"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Birim Maliyet</label>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={editForm.unitCost}
                              onChange={(e) => setEditForm({ ...editForm, unitCost: e.target.value })}
                              className="input-field w-32"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Tedarikci</label>
                            <input
                              value={editForm.supplier}
                              onChange={(e) => setEditForm({ ...editForm, supplier: e.target.value })}
                              className="input-field w-48"
                            />
                          </div>
                          <button onClick={() => saveEdit(m.id)} disabled={submitting} className="btn-primary text-xs py-2">
                            {submitting ? "Kaydediliyor..." : "Kaydet"}
                          </button>
                          <button onClick={() => setEditingId(null)} className="btn-secondary text-xs py-2">
                            Vazgec
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-trexo-muted text-sm">
                    Kayit bulunamadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
