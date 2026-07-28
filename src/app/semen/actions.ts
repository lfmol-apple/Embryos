"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function criarEstoqueSemen(formData: FormData) {
  const db = await getDb();
  const touroId     = parseInt(formData.get("touroId") as string);
  const clienteIdRaw = formData.get("clienteId") as string;
  const clienteId   = clienteIdRaw ? parseInt(clienteIdRaw) : null;
  const tipoSemen   = formData.get("tipoSemen") as string;
  const partida     = (formData.get("partida") as string) || null;
  const tipoPartida = partida ? (formData.get("tipoPartida") as string) || null : null;
  const numPalhetas = parseInt(formData.get("numPalhetas") as string);
  const botijao     = formData.get("botijao") as string;
  const caneco      = formData.get("caneco") as string;
  const rack        = formData.get("rack") as string;
  const observacoes = (formData.get("observacoes") as string) || null;

  await db.estoqueSemen.create({
    data: { touroId, clienteId, tipoSemen, partida, tipoPartida, numPalhetas, botijao, caneco, rack, observacoes },
  });
  revalidatePath("/semen");
}

export async function excluirEstoqueSemen(id: number) {
  const db = await getDb();
  await db.estoqueSemen.delete({ where: { id } });
  revalidatePath("/semen");
}

export async function criarEmbriaoCriopreservado(formData: FormData) {
  const db = await getDb();
  const sessaoId    = parseInt(formData.get("sessaoId") as string);
  const palheta     = formData.get("palheta") as string;
  const numEmbrioes = parseInt(formData.get("numEmbrioes") as string) || 1;
  const tipo        = (formData.get("tipo") as string) || "VT";
  const botijao     = formData.get("botijao") as string;
  const caneco      = formData.get("caneco") as string;
  const rack        = formData.get("rack") as string;
  const observacoes = (formData.get("observacoes") as string) || null;

  await db.embriaoCriopreservado.create({
    data: { sessaoId, palheta, numEmbrioes, tipo, botijao, caneco, rack, observacoes },
  });
  revalidatePath("/semen");
}

export async function excluirEmbriao(id: number) {
  const db = await getDb();
  await db.embriaoCriopreservado.delete({ where: { id } });
  revalidatePath("/semen");
}
