import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

export async function GET() {
  const guard = await requireSession();
  if (guard.error) return guard.error;

  const alerts = await prisma.stockAlert.findMany({
    where: { isResolved: false },
    include: { material: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(alerts);
}
