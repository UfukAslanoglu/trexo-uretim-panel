import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";
import { ProductionStage } from "@prisma/client";

const stageSchema = z.object({
  toStage: z.nativeEnum(ProductionStage),
  note: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireSession();
  if (guard.error) return guard.error;
  const session = guard.session!;

  const body = await req.json();
  const parsed = stageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const workOrder = await prisma.workOrder.findUnique({ where: { id: params.id } });
  if (!workOrder) return NextResponse.json({ message: "Is emri bulunamadi." }, { status: 404 });

  const isOwner = workOrder.assignedToId === session.user.id;
  const isCeo = session.user.role === "CEO";
  if (!isOwner && !isCeo) {
    return NextResponse.json({ message: "Bu is emrini guncelleme yetkiniz yok." }, { status: 403 });
  }

  const { toStage, note } = parsed.data;

  const [updated] = await prisma.$transaction([
    prisma.workOrder.update({
      where: { id: params.id },
      data: {
        stage: toStage,
        completedDate: toStage === "COMPLETED" ? new Date() : workOrder.completedDate,
      },
    }),
    prisma.stageHistory.create({
      data: {
        workOrderId: params.id,
        fromStage: workOrder.stage,
        toStage,
        changedById: session.user.id,
        note,
      },
    }),
  ]);

  return NextResponse.json(updated);
}
