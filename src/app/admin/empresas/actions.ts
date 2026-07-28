"use server";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

async function assertAdmin() {
  const session = await getSession();
  if (!session.isAdmin) throw new Error("Acesso negado");
}

export async function ativarEmpresa(id: number) {
  await assertAdmin();
  await prisma.empresa.update({ where: { id }, data: { ativo: true } });
  revalidatePath("/admin/empresas");
}

export async function desativarEmpresa(id: number) {
  await assertAdmin();
  await prisma.empresa.update({ where: { id }, data: { ativo: false } });
  revalidatePath("/admin/empresas");
}

export async function excluirEmpresa(id: number) {
  await assertAdmin();
  await prisma.empresa.delete({ where: { id } });
  revalidatePath("/admin/empresas");
}

export async function criarEmpresaAdmin(formData: FormData) {
  await assertAdmin();
  const nome    = (formData.get("nome") as string).trim();
  const email   = (formData.get("email") as string).trim().toLowerCase();
  const senha   = formData.get("senha") as string;
  const isAdmin = formData.get("isAdmin") === "1";

  if (!nome || !email || !senha) return;

  const senhaHash = await bcrypt.hash(senha, 12);
  await prisma.empresa.create({ data: { nome, email, senhaHash, ativo: true, isAdmin } });
  revalidatePath("/admin/empresas");
}

export async function redefinirSenha(id: number, formData: FormData) {
  await assertAdmin();
  const nova = formData.get("senha") as string;
  if (!nova || nova.length < 8) return;
  const senhaHash = await bcrypt.hash(nova, 12);
  await prisma.empresa.update({ where: { id }, data: { senhaHash } });
  revalidatePath("/admin/empresas");
}
