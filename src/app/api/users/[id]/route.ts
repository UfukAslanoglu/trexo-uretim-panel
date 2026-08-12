import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["CEO", "EMPLOYEE"]).optional(),
  active: z.boolean().optional(), // false = pasife al (silme yerine bu kullanilir)
  newPassword: z.string().min(6).optional(), // sifre sifirlama
});

// PATCH /api/users/:id -> ad/rol/aktiflik guncelle, istege bagli sifre sifirla (CEO)
// Not: Kullanicilar gercekten silinmez; is emirleri/stok hareketleri gecmisi
// onlara bagli oldugu icin "active=false" ile pasife alinir (girisi engellenir).
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const { newPassword, ...rest } = parsed.data;

  // CEO kendi hesabini pasife alamasin (sistemin disinda kalmasin)
  if (rest.active === false && params.id === guard.session!.user.id) {
    return NextResponse.json({ message: "Kendi hesabinizi pasife alamazsiniz." }, { status: 400 });
  }

  const data: Record<string, unknown> = { ...rest };
  if (newPassword) {
    data.passwordHash = await bcrypt.hash(newPassword, 10);
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data,
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
  });

  return NextResponse.json(user);
}
