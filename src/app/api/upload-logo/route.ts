import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("logo") as File | null;
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "Arquivo inválido" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext    = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const fname  = `empresa_${session.empresaId}_${Date.now()}.${ext}`;
  const dir    = path.join(process.cwd(), "public", "uploads", "logos");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fname), buffer);

  const logoPath = `/uploads/logos/${fname}`;

  await prisma.empresa.update({
    where: { id: session.empresaId },
    data:  { logoPath },
  });

  // Atualiza sessão com novo logo
  session.logoPath = logoPath;
  await session.save();

  return NextResponse.json({ logoPath });
}
