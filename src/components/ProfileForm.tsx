"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useToast } from "./ToastProvider";

type Profile = { id: string; name: string; email: string; role: "CEO" | "EMPLOYEE" };

export default function ProfileForm() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((p: Profile) => {
        setProfile(p);
        setName(p.name);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword && newPassword !== confirmPassword) {
      setError("Yeni sifreler birbiriyle eslesmiyor.");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name !== profile?.name ? name : undefined,
        currentPassword,
        newPassword: newPassword || undefined,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Guncellenemedi.");
      return;
    }

    showToast("Profiliniz guncellendi.", "success");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    if (newPassword) {
      showToast("Sifreniz degisti, guvenlik icin tekrar giris yapmaniz gerekiyor.", "info");
      setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
    }
  }

  if (!profile) return <p className="text-trexo-muted text-sm">Yukleniyor...</p>;

  return (
    <form onSubmit={handleSubmit} className="card p-6 max-w-lg space-y-4">
      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">E-posta</label>
        <input value={profile.email} disabled className="input-field w-full opacity-60 cursor-not-allowed" />
        <p className="text-[11px] text-trexo-muted mt-1">E-posta adresi degistirilemez.</p>
      </div>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">Ad Soyad</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="input-field w-full" />
      </div>

      <hr className="border-trexo-border" />

      <p className="text-xs text-trexo-muted">
        Sifreni degistirmek istemiyorsan asagidaki iki alani bos birak, sadece
        "Mevcut Sifre" alanini doldurman yeterli.
      </p>

      <div>
        <label className="block text-[11px] text-trexo-muted mb-1">Mevcut Sifre</label>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="input-field w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Yeni Sifre (opsiyonel)</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input-field w-full"
            placeholder="en az 6 karakter"
          />
        </div>
        <div>
          <label className="block text-[11px] text-trexo-muted mb-1">Yeni Sifre (tekrar)</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-field w-full"
          />
        </div>
      </div>

      {error && <p className="text-sm text-trexo-danger">{error}</p>}

      <button type="submit" disabled={submitting} className="btn-primary text-sm">
        {submitting ? "Kaydediliyor..." : "Degisiklikleri Kaydet"}
      </button>
    </form>
  );
}
