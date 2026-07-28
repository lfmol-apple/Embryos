"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

export async function atualizarPerfil(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) redirect("/login");

  const nome        = (formData.get("nome") as string).trim();
  const razaoSocial = (formData.get("razaoSocial") as string).trim() || null;
  const cnpj        = (formData.get("cnpj") as string).trim() || null;
  const cpf         = (formData.get("cpf") as string).trim() || null;
  const email       = (formData.get("email") as string).trim().toLowerCase();
  const telefone    = (formData.get("telefone") as string).trim() || null;
  const cep         = (formData.get("cep") as string).trim() || null;
  const logradouro  = (formData.get("logradouro") as string).trim() || null;
  const numero      = (formData.get("numero") as string).trim() || null;
  const complemento = (formData.get("complemento") as string).trim() || null;
  const bairro      = (formData.get("bairro") as string).trim() || null;
  const cidade      = (formData.get("cidade") as string).trim() || null;
  const uf          = (formData.get("uf") as string).trim() || null;
  const novaSenha   = (formData.get("novaSenha") as string).trim();
  const confirmar   = (formData.get("confirmar") as string).trim();

  if (!nome || !email) return { error: "Nome e e-mail são obrigatórios." };

  // Verifica se e-mail já existe em outra empresa
  const outro = await prisma.empresa.findUnique({ where: { email } });
  if (outro && outro.id !== session.empresaId) return { error: "Este e-mail já está em uso por outra empresa." };

  // Troca de senha (opcional)
  let senhaHash: string | undefined;
  if (novaSenha) {
    if (novaSenha.length < 8) return { error: "A nova senha deve ter pelo menos 8 caracteres." };
    if (novaSenha !== confirmar) return { error: "As senhas não coincidem." };
    senhaHash = await bcrypt.hash(novaSenha, 12);
  }

  // Logo upload (opcional)
  let logoPath: string | undefined;
  const logoFile = formData.get("logo") as File | null;
  if (logoFile && logoFile.size > 0) {
    const buffer = Buffer.from(await logoFile.arrayBuffer());
    const ext    = logoFile.name.split(".").pop()?.toLowerCase() ?? "png";
    const fname  = `empresa_${session.empresaId}_${Date.now()}.${ext}`;
    const dir    = path.join(process.cwd(), "public", "uploads", "logos");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, fname), buffer);
    logoPath = `/uploads/logos/${fname}`;
  }

  await prisma.empresa.update({
    where: { id: session.empresaId },
    data: {
      nome, razaoSocial, cnpj, cpf, email, telefone,
      cep, logradouro, numero, complemento, bairro, cidade, uf,
      ...(logoPath    ? { logoPath }    : {}),
      ...(senhaHash   ? { senhaHash }   : {}),
    },
  });

  // Atualiza session com novos dados
  session.empresaNome = nome;
  if (logoPath) session.logoPath = logoPath;
  await session.save();

  revalidatePath("/perfil");
  return { ok: true };
}
