import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/rbac";

// GET /api/materials?includeArchived=1 -> varsayilan olarak sadece aktif malzemeler
export async function GET(req: NextRequest) {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const { searchParams } = new URL(req.url);
  const includeArchived = searchParams.get("includeArchived") === "1";

  const materials = await prisma.material.findMany({
    where: includeArchived ? {} : { active: true },
    orderBy: { name: "asc" },
  });

  const withStatus = materials.map((m) => ({
    ...m,
    isCritical: Number(m.quantityOnHand) <= Number(m.criticalLevel),
  }));

  return NextResponse.json(withStatus);
}

const createSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  category: z.enum(["RAW_MATERIAL", "ELECTRONIC", "SEMI_FINISHED"]),
  unit: z.string().min(1),
  quantityOnHand: z.number().nonnegative().default(0),
  criticalLevel: z.number().nonnegative().default(0),
  unitCost: z.number().nonnegative().optional(),
  supplier: z.string().optional(),
});

// POST /api/materials -> yeni malzeme tanimi (yalnizca CEO)
export async function POST(req: NextRequest) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const existing = await prisma.material.findUnique({ where: { code: parsed.data.code } });
  if (existing) {
    return NextResponse.json({ message: "Bu malzeme kodu zaten kayitli." }, { status: 409 });
  }

  const material = await prisma.material.create({ data: parsed.data });
  return NextResponse.json(material, { status: 201 });
}
