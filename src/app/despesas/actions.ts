"use server";

import { getDb } from "@/lib/db";
import { exigirAcessoFinanceiro } from "@/lib/acesso";
import { revalidatePath } from "next/cache";

export async function criarDespesa(formData: FormData) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  const data          = new Date(formData.get("data") as string);
  const centroCusto   = formData.get("centroCusto") as string;
  const motivo        = formData.get("motivo") as string;
  const numUnidades   = parseInt(formData.get("numUnidades") as string);
  const valorUnitario = parseFloat(formData.get("valorUnitario") as string);
  const vencStr       = formData.get("vencimento") as string;
  const vencimento    = vencStr ? new Date(vencStr) : null;

  await db.despesa.create({
    data: { data, centroCusto, motivo, numUnidades, valorUnitario, vencimento, status: "A_PAGAR" },
  });
  revalidatePath("/despesas");
  revalidatePath("/");
}

export async function marcarDespesaPaga(id: number) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  await db.despesa.update({
    where: { id },
    data: { status: "PAGO", dataPagamento: new Date() },
  });
  revalidatePath("/despesas");
  revalidatePath("/");
}

export async function excluirDespesa(id: number) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  await db.despesa.delete({ where: { id } });
  revalidatePath("/despesas");
  revalidatePath("/");
}

export async function editarDespesa(id: number, formData: FormData) {
  await exigirAcessoFinanceiro();
  const db = await getDb();
  const data          = new Date(formData.get("data") as string);
  const centroCusto   = formData.get("centroCusto") as string;
  const motivo        = formData.get("motivo") as string;
  const numUnidades   = parseInt(formData.get("numUnidades") as string);
  const valorUnitario = parseFloat(formData.get("valorUnitario") as string);
  const vencStr       = formData.get("vencimento") as string;
  const vencimento    = vencStr ? new Date(vencStr) : null;

  await db.despesa.update({
    where: { id },
    data: { data, centroCusto, motivo, numUnidades, valorUnitario, vencimento },
  });
  revalidatePath("/despesas");
  revalidatePath("/");
}
