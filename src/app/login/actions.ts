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

  const empresa = await prisma.empresa.findUnique({ where: { email } });

  if (!empresa || !empresa.ativo) {
    return { error: "E-mail ou senha incorretos." };
  }

  if (!(await bcrypt.compare(senha, empresa.senhaHash))) {
    return { error: "E-mail ou senha incorretos." };
  }

  const session = await getSession();
  session.isLoggedIn  = true;
  session.empresaId   = empresa.id;
  session.empresaNome = empresa.nome;
  session.logoPath    = empresa.logoPath ?? undefined;
  session.isAdmin     = empresa.isAdmin;
  await session.save();

  redirect("/");
}

export async function logoutAction() {
  const session = await getSession();
  await session.destroy();
  redirect("/login");
}
