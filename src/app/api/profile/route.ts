import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

// GET /api/profile -> giris yapmis kullanicinin kendi bilgileri
export async function GET() {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const user = await prisma.user.findUnique({
    where: { id: guard.session!.user.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return NextResponse.json(user);
}

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  currentPassword: z.string().min(1, "Mevcut sifrenizi girin."),
  newPassword: z.string().min(6, "Yeni sifre en az 6 karakter olmali.").optional(),
});

// PATCH /api/profile -> HERKES kendi adini/sifresini degistirebilir.
// Guvenlik: sifre degisikligi (ve genel guncelleme) icin mevcut sifre dogrulanir.
// Baskasinin hesabini degistirmek icin bu endpoint kullanilamaz (id parametresi yok,
// hep oturum sahibinin kendi kaydi guncellenir).
export async function PATCH(req: NextRequest) {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const { name, currentPassword, newPassword } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: guard.session!.user.id } });
  if (!user) return NextResponse.json({ message: "Kullanici bulunamadi." }, { status: 404 });

  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isValid) {
    return NextResponse.json({ message: "Mevcut sifre yanlis." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (name) data.name = name;
  if (newPassword) data.passwordHash = await bcrypt.hash(newPassword, 10);

  const updated = await prisma.user.update({
    where: { id: user.id },
    data,
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(updated);
}
