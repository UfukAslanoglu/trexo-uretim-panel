"use client";

import { useState } from "react";

export default function NewEmployeeForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "EMPLOYEE" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Kullanici olusturulamadi.");
      return;
    }

    setForm({ name: "", email: "", password: "", role: "EMPLOYEE" });
    setOpen(false);
    onCreated();
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary text-sm">
        + Yeni Kullanici Ekle
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-4 max-w-lg">
      <h3 className="text-sm font-semibold">Yeni Kullanici</h3>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">Ad Soyad</label>
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="input-field w-full"
        />
      </div>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">E-posta</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="input-field w-full"
          placeholder="ornek@trexoinovasyon.com"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Gecici Sifre</label>
          <input
            type="text"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-field w-full"
            placeholder="en az 6 karakter"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Rol</label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="input-field w-full"
          >
            <option value="EMPLOYEE">Calisan</option>
            <option value="CEO">CEO / Yonetici</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-trexo-danger">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn-primary text-sm">
          {submitting ? "Olusturuluyor..." : "Kullaniciyi Olustur"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-secondary text-sm">
          Vazgec
        </button>
      </div>
    </form>
  );
}
