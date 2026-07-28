"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error: string }> {
  const email = (formData.get("email") as string).trim().toLowerCase();
  const senha  = formData.get("senha") as string;

  // Tenta login como dono da empresa
  const empresa = await prisma.empresa.findUnique({ where: { email } });
  if (empresa) {
    if (!empresa.ativo) return { error: "Empresa inativa. Entre em contato com o suporte." };
    if (!(await bcrypt.compare(senha, empresa.senhaHash))) return { error: "E-mail ou senha incorretos." };

    const session = await getSession();
    session.isLoggedIn    = true;
    session.empresaId     = empresa.id;
    session.empresaNome   = empresa.nome;
    session.logoPath      = empresa.logoPath ?? undefined;
    session.isAdmin       = empresa.isAdmin;
    session.isEmpresaAdmin = true;
    session.usuarioId     = undefined;
    session.usuarioNome   = undefined;
    await session.save();
    redirect("/");
  }

  // Tenta login como colaborador (UsuarioEmpresa)
  const usuario = await prisma.usuarioEmpresa.findUnique({ where: { email } });
  if (usuario) {
    if (!usuario.ativo) return { error: "Usuário inativo. Fale com o administrador." };
    if (!(await bcrypt.compare(senha, usuario.senhaHash))) return { error: "E-mail ou senha incorretos." };

    const emp = await prisma.empresa.findUnique({ where: { id: usuario.empresaId } });
    if (!emp || !emp.ativo) return { error: "Empresa inativa. Entre em contato com o suporte." };

    const session = await getSession();
    session.isLoggedIn     = true;
    session.empresaId      = emp.id;
    session.empresaNome    = emp.nome;
    session.logoPath       = emp.logoPath ?? undefined;
    session.isAdmin        = false;
    session.isEmpresaAdmin = false;
    session.usuarioId      = usuario.id;
    session.usuarioNome    = usuario.nome;
    await session.save();
    redirect("/");
  }

  return { error: "E-mail ou senha incorretos." };
}

export async function logoutAction() {
  const session = await getSession();
  await session.destroy();
  redirect("/login");
}
