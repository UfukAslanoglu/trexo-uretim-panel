import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  category: z.enum(["RAW_MATERIAL", "ELECTRONIC", "SEMI_FINISHED"]).optional(),
  unit: z.string().min(1).optional(),
  criticalLevel: z.number().nonnegative().optional(),
  unitCost: z.number().nonnegative().nullable().optional(),
  supplier: z.string().nullable().optional(),
  active: z.boolean().optional(),
});

// PATCH: malzeme tanim bilgilerini gunceller, ayrica active:false/true ile
// arsivleme / geri getirme islemi de bu endpoint uzerinden yapilir (CEO)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const material = await prisma.material.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json(material);
}

// DELETE: gercek silme yerine ARSIVLER (active=false).
// Boylece bu malzemeyle ilgili gecmis stok hareketleri / raporlar bozulmaz.
// Malzeme listesinde artik gorunmez ama veritabaninda durur, istenirse geri getirilebilir.
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const material = await prisma.material.update({
    where: { id: params.id },
    data: { active: false },
  });

  return NextResponse.json({ message: "Malzeme arsivlendi.", material });
}
