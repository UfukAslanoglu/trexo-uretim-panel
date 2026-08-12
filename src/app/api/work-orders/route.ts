import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const { searchParams } = new URL(req.url);
  const stage = searchParams.get("stage");
  const assignedToId = searchParams.get("assignedToId");

  const workOrders = await prisma.workOrder.findMany({
    where: {
      ...(stage ? { stage: stage as any } : {}),
      ...(assignedToId ? { assignedToId } : {}),
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      _count: { select: { stockMovements: true } },
    },
    orderBy: [{ priority: "desc" }, { targetDate: "asc" }],
  });

  return NextResponse.json(workOrders);
}

const createSchema = z.object({
  serialNumber: z.string().min(3),
  productName: z.string().min(2),
  productType: z.string().min(2),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  assignedToId: z.string().optional(),
  targetDate: z.string().datetime().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  const existing = await prisma.workOrder.findUnique({ where: { serialNumber: data.serialNumber } });
  if (existing) {
    return NextResponse.json({ message: "Bu seri numarasi zaten kullaniliyor." }, { status: 409 });
  }

  const workOrder = await prisma.workOrder.create({
    data: {
      serialNumber: data.serialNumber,
      productName: data.productName,
      productType: data.productType,
      priority: data.priority,
      assignedToId: data.assignedToId,
      targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      notes: data.notes,
      createdById: guard.session!.user.id,
      stageHistory: {
        create: {
          fromStage: null,
          toStage: "DESIGN",
          changedById: guard.session!.user.id,
          note: "Is emri olusturuldu.",
        },
      },
    },
    include: { assignedTo: true, createdBy: true },
  });

  return NextResponse.json(workOrder, { status: 201 });
}
