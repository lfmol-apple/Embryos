import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

const LIBERACAO_MS = 30 * 60 * 1000; // 30 minutos

// Consulta: a senha do admin já foi digitada recentemente nesta sessão?
export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const liberado = !!session.adminLiberadoAte && session.adminLiberadoAte > Date.now();
  return NextResponse.json({ ok: liberado });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { senha } = await req.json();
  if (!senha) return NextResponse.json({ ok: false }, { status: 400 });

  const empresa = await prisma.empresa.findUnique({ where: { id: session.empresaId } });
  if (!empresa) return NextResponse.json({ ok: false }, { status: 404 });

  const ok = await bcrypt.compare(senha, empresa.senhaHash);
  if (ok) {
    session.adminLiberadoAte = Date.now() + LIBERACAO_MS;
    await session.save();
  }
  return NextResponse.json({ ok });
}
