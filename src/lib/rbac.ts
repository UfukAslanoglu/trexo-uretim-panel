import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

export async function requireRole(allowedRoles: Role[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { error: NextResponse.json({ message: "Oturum gerekli." }, { status: 401 }), session: null };
  }

  if (!allowedRoles.includes(session.user.role)) {
    return { error: NextResponse.json({ message: "Bu islem icin yetkiniz yok." }, { status: 403 }), session: null };
  }

  return { error: null, session };
}

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { error: NextResponse.json({ message: "Oturum gerekli." }, { status: 401 }), session: null };
  }
  return { error: null, session };
}
