"use server";

import { getDb } from "@/lib/db";
import { exigirAcessoFinanceiro } from "@/lib/acesso";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";

type ItemFaturamento = { produto: string; numUnidades: string; valorUnitario: string };

export async function criarFaturamento(formData: FormData) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  const data      = new Date(formData.get("data") as string);
  const fazenda   = (formData.get("fazenda") as string) || "";
  const clienteId = parseInt(formData.get("clienteId") as string);
  const vencimento = new Date(formData.get("vencimento") as string);
  const itens: ItemFaturamento[] = JSON.parse(formData.get("itens") as string);
  const grupoId = randomUUID();

  for (const item of itens) {
    await db.faturamento.create({
      data: {
        data,
        fazenda,
        clienteId,
        vencimento,
        status: "A_VENCER",
        produto: item.produto,
        numUnidades: parseInt(item.numUnidades),
        valorUnitario: parseFloat(item.valorUnitario),
        grupoId,
      },
    });
  }

  revalidatePath("/faturamento");
  revalidatePath("/");
}

export async function marcarFaturamentoPago(id: number) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  await db.faturamento.update({
    where: { id },
    data: { status: "PAGO", dataPagamento: new Date() },
  });
  revalidatePath("/faturamento");
  revalidatePath("/");
}

export async function reverterFaturamentoPendente(id: number) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  await db.faturamento.update({
    where: { id },
    data: { status: "A_VENCER", dataPagamento: null },
  });
  revalidatePath("/faturamento");
  revalidatePath("/");
}

export async function excluirFaturamento(id: number) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  await db.faturamento.delete({ where: { id } });
  revalidatePath("/faturamento");
  revalidatePath("/");
}

export async function editarFaturamento(id: number, formData: FormData) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  const data          = new Date(formData.get("data") as string);
  const fazenda       = (formData.get("fazenda") as string) || "";
  const clienteId     = parseInt(formData.get("clienteId") as string);
  const produto       = formData.get("produto") as string;
  const numUnidades   = parseInt(formData.get("numUnidades") as string);
  const valorUnitario = parseFloat(formData.get("valorUnitario") as string);
  const vencimento    = new Date(formData.get("vencimento") as string);
  const statusForm    = formData.get("status") as string;

  const isPago        = statusForm === "PAGO";
  const dataPagRaw    = formData.get("dataPagamento") as string;
  const dataPagamento = isPago && dataPagRaw ? new Date(dataPagRaw) : null;
  const status        = isPago ? "PAGO" : "A_VENCER";

  await db.faturamento.update({
    where: { id },
    data: { data, fazenda, clienteId, produto, numUnidades, valorUnitario, vencimento, status, dataPagamento },
  });
  revalidatePath("/faturamento");
  revalidatePath("/");
}
