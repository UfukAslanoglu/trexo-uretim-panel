import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export async function PATCH(_req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireRole(["CEO"]);
  if (guard.error) return guard.error;

  const alert = await prisma.stockAlert.update({
    where: { id: params.id },
    data: { isResolved: true, resolvedAt: new Date() },
  });

  return NextResponse.json(alert);
}
