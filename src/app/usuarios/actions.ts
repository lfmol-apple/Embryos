"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function assertEmpresaAdmin() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId || !session.isEmpresaAdmin) {
    redirect("/");
  }
  return session;
}

export async function criarUsuario(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await assertEmpresaAdmin();

  const nome  = (formData.get("nome") as string).trim();
  const email = (formData.get("email") as string).trim().toLowerCase();
  const senha = formData.get("senha") as string;

  if (!nome || !email || !senha) return { error: "Preencha todos os campos." };
  if (senha.length < 8) return { error: "Senha mínima de 8 caracteres." };

  const existe = await prisma.usuarioEmpresa.findUnique({ where: { email } });
  if (existe) return { error: "Este e-mail já está cadastrado." };

  // Verifica se o email não é o da própria empresa
  const empEmail = await prisma.empresa.findUnique({ where: { email } });
  if (empEmail) return { error: "Este e-mail já está em uso." };

  const senhaHash = await bcrypt.hash(senha, 12);
  await prisma.usuarioEmpresa.create({
    data: { empresaId: session.empresaId!, nome, email, senhaHash },
  });

  revalidatePath("/usuarios");
  return { ok: true };
}

export async function ativarUsuario(id: number) {
  await assertEmpresaAdmin();
  await prisma.usuarioEmpresa.update({ where: { id }, data: { ativo: true } });
  revalidatePath("/usuarios");
}

export async function desativarUsuario(id: number) {
  await assertEmpresaAdmin();
  await prisma.usuarioEmpresa.update({ where: { id }, data: { ativo: false } });
  revalidatePath("/usuarios");
}

export async function excluirUsuario(id: number) {
  await assertEmpresaAdmin();
  await prisma.usuarioEmpresa.delete({ where: { id } });
  revalidatePath("/usuarios");
}

export async function redefinirSenhaUsuario(id: number, novaSenha: string) {
  await assertEmpresaAdmin();
  if (novaSenha.length < 8) return { error: "Senha mínima de 8 caracteres." };
  const senhaHash = await bcrypt.hash(novaSenha, 12);
  await prisma.usuarioEmpresa.update({ where: { id }, data: { senhaHash } });
  revalidatePath("/usuarios");
  return { ok: true };
}
