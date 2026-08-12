"use client";

import { Fragment, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";
import NewEmployeeForm from "./NewEmployeeForm";
import { useToast } from "./ToastProvider";

type TeamUser = {
  id: string;
  name: string;
  email: string;
  role: "CEO" | "EMPLOYEE";
  active: boolean;
  createdAt: string;
  _count: { assignedOrders: number };
};

export default function TeamTable() {
  const { data: session } = useSession();
  const { showToast } = useToast();
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "EMPLOYEE", newPassword: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(u: TeamUser) {
    setEditingId(u.id);
    setEditForm({ name: u.name, role: u.role, newPassword: "" });
    setError(null);
  }

  async function saveEdit(id: string) {
    setSubmitting(true);
    setError(null);
    const payload: Record<string, unknown> = { name: editForm.name, role: editForm.role };
    if (editForm.newPassword) payload.newPassword = editForm.newPassword;

    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Guncellenemedi.");
      return;
    }
    showToast("Kullanici guncellendi.", "success");
    setEditingId(null);
    load();
  }

  async function toggleActive(u: TeamUser) {
    if (!confirm(u.active ? `${u.name} kullanicisini pasife almak istediginize emin misiniz? Girisi engellenir.` : `${u.name} kullanicisini tekrar aktif etmek istiyor musunuz?`)) return;
    const res = await fetch(`/api/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !u.active }),
    });
    if (res.ok) {
      showToast(u.active ? `${u.name} pasife alindi.` : `${u.name} tekrar aktif edildi.`, "success");
      load();
    } else {
      const data = await res.json();
      showToast(data.message ?? "Islem basarisiz.", "error");
    }
  }

  return (
    <div>
      <div className="mb-4">
        <NewEmployeeForm onCreated={() => { showToast("Kullanici olusturuldu.", "success"); load(); }} />
      </div>

      {loading ? (
        <p className="text-trexo-muted text-sm">Yukleniyor...</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-trexo-muted uppercase border-b border-trexo-border">
                <th className="px-4 py-3 font-medium">Ad Soyad</th>
                <th className="px-4 py-3 font-medium">E-posta</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Atanan Is</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 font-medium text-right">Islem</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <Fragment key={u.id}>
                  <tr className="border-b border-trexo-border/60 last:border-0">
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3 text-trexo-muted">{u.email}</td>
                    <td className="px-4 py-3">{u.role === "CEO" ? "CEO / Yonetici" : "Calisan"}</td>
                    <td className="px-4 py-3 text-trexo-muted">{u._count.assignedOrders}</td>
                    <td className="px-4 py-3">
                      {u.active ? (
                        <span className="badge bg-trexo-success/15 text-trexo-success border border-trexo-success/30">
                          Aktif
                        </span>
                      ) : (
                        <span className="badge bg-trexo-muted/15 text-trexo-muted border border-trexo-border">
                          Pasif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button className="text-xs text-trexo-accent2 hover:underline" onClick={() => startEdit(u)}>
                        Duzenle
                      </button>
                      <button
                        className={clsx("text-xs hover:underline", u.active ? "text-trexo-danger" : "text-trexo-success")}
                        onClick={() => toggleActive(u)}
                        disabled={u.id === session?.user?.id}
                        title={u.id === session?.user?.id ? "Kendi hesabinizi pasife alamazsiniz" : undefined}
                      >
                        {u.active ? "Pasife Al" : "Aktif Et"}
                      </button>
                    </td>
                  </tr>
                  {editingId === u.id && (
                    <tr className="bg-trexo-panel2/60">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Ad Soyad</label>
                            <input
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="input-field w-48"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Rol</label>
                            <select
                              value={editForm.role}
                              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                              className="input-field w-40"
                            >
                              <option value="EMPLOYEE">Calisan</option>
                              <option value="CEO">CEO / Yonetici</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] text-trexo-muted mb-1">Yeni Sifre (opsiyonel)</label>
                            <input
                              type="text"
                              value={editForm.newPassword}
                              onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                              className="input-field w-48"
                              placeholder="degistirmek istemiyorsan bos birak"
                            />
                          </div>
                          <button
                            onClick={() => saveEdit(u.id)}
                            disabled={submitting}
                            className="btn-primary text-xs py-2"
                          >
                            {submitting ? "Kaydediliyor..." : "Kaydet"}
                          </button>
                          <button onClick={() => setEditingId(null)} className="btn-secondary text-xs py-2">
                            Vazgec
                          </button>
                        </div>
                        {error && <p className="text-xs text-trexo-danger mt-2">{error}</p>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-trexo-muted text-sm">
                    Henuz kullanici yok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 card p-4 border-trexo-warn/20 bg-trexo-warn/5">
        <p className="text-xs text-trexo-muted leading-relaxed">
          <span className="text-trexo-warn font-medium">Veri gizliligi notu:</span> Bu sayfada
          calisanlarin ad-soyad ve e-posta bilgileri islenmektedir. Bu bilgiler yalnizca sirket ici
          uretim/stok takibi amaciyla kullanilir, ucuncu taraflarla paylasilmaz. Bir calisan ayrildiginda
          hesabini "Pasife Al" ile erisimini kapatabilirsin; gecmis kayitlarin (kim hangi ise atanmis,
          hangi malzemeyi kullanmis) dogrulugu icin hesaplar tamamen silinmez.
        </p>
      </div>
    </div>
  );
}
