import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";
import { StockMovementType } from "@prisma/client";

const usageSchema = z.object({
  materialId: z.string(),
  quantity: z.number().positive(),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]).default("OUT"),
  workOrderId: z.string().optional(),
  note: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireSession();
  if (guard.error) return guard.error;
  const session = guard.session!;

  const body = await req.json();
  const parsed = usageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Gecersiz veri.", errors: parsed.error.flatten() }, { status: 400 });
  }

  const { materialId, quantity, type, workOrderId, note } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const material = await tx.material.findUnique({ where: { id: materialId } });
      if (!material) throw new Error("MATERIAL_NOT_FOUND");

      const currentQty = Number(material.quantityOnHand);
      const delta = type === "OUT" ? -quantity : quantity;
      const newQty = currentQty + delta;

      if (newQty < 0) throw new Error("INSUFFICIENT_STOCK");

      const updatedMaterial = await tx.material.update({
        where: { id: materialId },
        data: { quantityOnHand: newQty },
      });

      const movement = await tx.stockMovement.create({
        data: {
          materialId,
          type: type as StockMovementType,
          quantity,
          workOrderId: workOrderId ?? undefined,
          performedById: session.user.id,
          note,
        },
      });

      let alertCreated = null;
      const isCritical = newQty <= Number(updatedMaterial.criticalLevel);

      if (isCritical) {
        const existingAlert = await tx.stockAlert.findFirst({
          where: { materialId, isResolved: false },
        });
        if (!existingAlert) {
          alertCreated = await tx.stockAlert.create({
            data: {
              materialId,
              level: "CRITICAL",
              message: `${updatedMaterial.name} kritik stok seviyesinin altinda dustu (${newQty} ${updatedMaterial.unit} kaldi, kritik seviye: ${updatedMaterial.criticalLevel} ${updatedMaterial.unit}).`,
            },
          });
        }
      } else {
        await tx.stockAlert.updateMany({
          where: { materialId, isResolved: false },
          data: { isResolved: true, resolvedAt: new Date() },
        });
      }

      return { material: updatedMaterial, movement, alertCreated };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err: any) {
    if (err.message === "MATERIAL_NOT_FOUND") {
      return NextResponse.json({ message: "Malzeme bulunamadi." }, { status: 404 });
    }
    if (err.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json({ message: "Yetersiz stok. Islem iptal edildi." }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ message: "Islem sirasinda hata olustu." }, { status: 500 });
  }
}
