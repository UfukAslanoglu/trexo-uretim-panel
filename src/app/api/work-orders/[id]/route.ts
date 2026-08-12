import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/rbac";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const workOrder = await prisma.workOrder.findUnique({
    where: { id: params.id },
    include: {
      assignedTo: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      stageHistory: { orderBy: { changedAt: "desc" }, include: { changedBy: { select: { name: true } } } },
      stockMovements: { include: { material: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!workOrder) return NextResponse.json({ message: "Is emri bulunamadi." }, { status: 404 });
  return NextResponse.json(workOrder);
}

const updateSchema = z.object({
  serialNumber: z.string().min(3).optional(),
  productName: z.string().min(2).optional(),
  productType: z.string().min(2).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  assignedToId: z.string().nullable().optional(),
  targetDate: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional(),
});

// PATCH: genel alanlari gunceller (CEO). Asama gecisi icin /stage endpoint'i kullanilir.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  if (data.serialNumber) {
    const existing = await prisma.workOrder.findFirst({
      where: { serialNumber: data.serialNumber, NOT: { id: params.id } },
    });
    if (existing) {
      return NextResponse.json({ message: "Bu seri numarasi baska bir is emrinde kullaniliyor." }, { status: 409 });
    }
  }

  const workOrder = await prisma.workOrder.update({
    where: { id: params.id },
    data: {
      ...data,
      targetDate: data.targetDate ? new Date(data.targetDate) : data.targetDate,
    },
    include: { assignedTo: { select: { id: true, name: true } }, createdBy: { select: { id: true, name: true } } },
  });

  return NextResponse.json(workOrder);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const workOrder = await prisma.workOrder.findUnique({ where: { id: params.id } });
  if (!workOrder) return NextResponse.json({ message: "Is emri bulunamadi." }, { status: 404 });

  await prisma.workOrder.delete({ where: { id: params.id } });
  return NextResponse.json({ message: "Is emri silindi." });
}
