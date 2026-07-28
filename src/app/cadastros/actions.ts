"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function criarCliente(formData: FormData) {
  const db = await getDb();
  const nome        = formData.get("nome") as string;
  const fazenda     = (formData.get("fazenda") as string)     || null;
  const razaoSocial = (formData.get("razaoSocial") as string) || null;
  const endereco    = (formData.get("endereco") as string)    || null;
  const telefone    = (formData.get("telefone") as string)    || null;
  await db.cliente.create({ data: { nome, fazenda, razaoSocial, endereco, telefone } });
  revalidatePath("/cadastros");
}

export async function criarDoadora(formData: FormData) {
  const db = await getDb();
  const rgd       = formData.get("rgd") as string;
  const nome      = formData.get("nome") as string;
  const raca      = formData.get("raca") as string;
  const clienteId = formData.get("clienteId") ? parseInt(formData.get("clienteId") as string) : null;
  await db.doadora.create({ data: { rgd, nome, raca, clienteId } });
  revalidatePath("/cadastros");
}

export async function criarTouro(formData: FormData) {
  const db = await getDb();
  const rgd       = formData.get("rgd") as string;
  const nome      = formData.get("nome") as string;
  const raca      = formData.get("raca") as string;
  const tipoSemen = (formData.get("tipoSemen") as string) || "CONVENCIONAL";
  const clienteId = formData.get("clienteId") ? parseInt(formData.get("clienteId") as string) : null;
  await db.touro.create({ data: { rgd, nome, raca, tipoSemen, clienteId } });
  revalidatePath("/cadastros");
}

export async function updateCliente(formData: FormData) {
  const db = await getDb();
  const id          = parseInt(formData.get("id") as string);
  const nome        = formData.get("nome") as string;
  const fazenda     = (formData.get("fazenda")     as string) || null;
  const razaoSocial = (formData.get("razaoSocial") as string) || null;
  const endereco    = (formData.get("endereco")    as string) || null;
  const telefone    = (formData.get("telefone")    as string) || null;
  await db.cliente.update({ where: { id }, data: { nome, fazenda, razaoSocial, endereco, telefone } });
  revalidatePath("/cadastros");
}

export async function updateDoadora(formData: FormData) {
  const db = await getDb();
  const id        = parseInt(formData.get("id") as string);
  const rgd       = formData.get("rgd") as string;
  const nome      = formData.get("nome") as string;
  const raca      = formData.get("raca") as string;
  const clienteId = formData.get("clienteId") ? parseInt(formData.get("clienteId") as string) : null;
  await db.doadora.update({ where: { id }, data: { rgd, nome, raca, clienteId } });
  revalidatePath("/cadastros");
}

export async function updateTouro(formData: FormData) {
  const db = await getDb();
  const id        = parseInt(formData.get("id") as string);
  const rgd       = formData.get("rgd") as string;
  const nome      = formData.get("nome") as string;
  const raca      = formData.get("raca") as string;
  const tipoSemen = (formData.get("tipoSemen") as string) || "CONVENCIONAL";
  await db.touro.update({ where: { id }, data: { rgd, nome, raca, tipoSemen } });
  revalidatePath("/cadastros");
}
