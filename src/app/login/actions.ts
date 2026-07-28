"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error: string }> {
  const login = (formData.get("login") as string).trim();
  const senha = formData.get("senha") as string;

  const usuario = await prisma.usuario.findUnique({ where: { login } });

  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return { error: "Login ou senha incorretos." };
  }

  const session = await getSession();
  session.userId    = usuario.id;
  session.nome      = usuario.nome;
  session.isLoggedIn = true;
  await session.save();

  redirect("/");
}

export async function logoutAction() {
  const session = await getSession();
  await session.destroy();
  redirect("/login");
}
