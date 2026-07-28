"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import fs from "fs";
import path from "path";

export async function registrarEmpresa(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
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
  const senha       = formData.get("senha") as string;
  const confirmar   = formData.get("confirmar") as string;

  if (!nome || !email || !senha) return { error: "Nome, e-mail e senha são obrigatórios." };
  if (senha.length < 8)          return { error: "A senha deve ter pelo menos 8 caracteres." };
  if (senha !== confirmar)       return { error: "As senhas não coincidem." };

  const existe = await prisma.empresa.findUnique({ where: { email } });
  if (existe) return { error: "Este e-mail já está cadastrado." };

  const senhaHash = await bcrypt.hash(senha, 12);

  // Logo upload (opcional)
  let logoPath: string | null = null;
  const logoFile = formData.get("logo") as File | null;
  if (logoFile && logoFile.size > 0) {
    const buffer = Buffer.from(await logoFile.arrayBuffer());
    const ext    = logoFile.name.split(".").pop()?.toLowerCase() ?? "png";
    const fname  = `empresa_${Date.now()}.${ext}`;
    const dest   = path.join(process.cwd(), "public", "uploads", "logos", fname);
    fs.writeFileSync(dest, buffer);
    logoPath = `/uploads/logos/${fname}`;
  }

  await prisma.empresa.create({
    data: {
      nome, razaoSocial, cnpj, cpf, email, telefone,
      cep, logradouro, numero, complemento, bairro, cidade, uf,
      logoPath, senhaHash, ativo: false, // aguarda aprovação
    },
  });

  redirect("/registro?ok=1");
}
