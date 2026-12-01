"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";

export async function criarSessaoPive(formData: FormData) {
  const dataOpu          = new Date(formData.get("dataOpu") as string);
  const doadoraId        = parseInt(formData.get("doadoraId") as string);
  const touroId          = parseInt(formData.get("touroId") as string);
  const clienteId        = parseInt(formData.get("clienteId") as string);
  const oocitosTotal     = parseInt(formData.get("oocitosTotal") as string) || 0;
  const oocitosviaveis   = parseInt(formData.get("oocitosviaveis") as string);
  const oocitosCiv       = parseInt(formData.get("oocitosCiv") as string);
  const clivados         = parseInt(formData.get("clivados") as string) || 0;
  const previa           = parseInt(formData.get("previa")   as string) || 0;
  const embProduzidos    = parseInt(formData.get("embProduzidos") as string);
  const embEnviadosCampo = parseInt(formData.get("embEnviadosCampo") as string);
  const te               = parseInt(formData.get("te") as string);
  const vt               = parseInt(formData.get("vt") as string);
  const dt               = parseInt(formData.get("dt") as string);

  const dataTeCongVtStr = formData.get("dataTeCongVt") as string | null;
  const tecnicoOpu      = (formData.get("tecnicoOpu") as string | null) || null;
  const labCampo        = (formData.get("labCampo")   as string | null) || null;
  const dataTeCongVt    = dataTeCongVtStr ? new Date(dataTeCongVtStr) : null;

  const db = await getDb();

  // Baixa automática no estoque de sêmen — lê partida antes de criar sessão
  const estoqueSemenId = parseInt(formData.get("estoqueSemenId") as string) || 0;
  const dosesUsadas    = parseFloat(formData.get("dosesUsadas") as string) || 0;
  let partidaDaSessao: string | null = null;
  if (estoqueSemenId > 0) {
    const estoqueInfo = await db.estoqueSemen.findUnique({ where: { id: estoqueSemenId }, select: { partida: true } });
    partidaDaSessao = estoqueInfo?.partida ?? null;
  }

  await db.sessaoPive.create({
    data: { dataOpu, doadoraId, touroId, clienteId, oocitosTotal, oocitosviaveis, oocitosCiv, clivados, previa, embProduzidos, embEnviadosCampo, te, vt, dt, dataTeCongVt, tecnicoOpu, labCampo, partida: partidaDaSessao },
  });

  if (estoqueSemenId > 0 && dosesUsadas > 0) {
    const estoqueAtual = await db.estoqueSemen.findUnique({
      where: { id: estoqueSemenId },
      select: { numPalhetas: true },
    });
    if (estoqueAtual) {
      // Arredonda para 4 casas decimais para evitar erros de ponto flutuante
      const novoSaldo = parseFloat(Math.max(0, estoqueAtual.numPalhetas - dosesUsadas).toFixed(4));
      await db.estoqueSemen.update({
        where: { id: estoqueSemenId },
        data:  { numPalhetas: novoSaldo },
      });
    }
    revalidatePath("/semen");
  }

  // Faturamento opcional
  const sessaoUsuario    = await getSession();
  const gerarFaturamento = !!sessaoUsuario.isEmpresaAdmin && formData.get("gerarFaturamento") === "1";
  const vencimentoFatStr = formData.get("vencimentoFat") as string | null;

  if (gerarFaturamento && vencimentoFatStr) {
    const vencimento = new Date(vencimentoFatStr);
    const precoTE    = parseFloat(formData.get("precoTE") as string) || 0;
    const precoVT    = parseFloat(formData.get("precoVT") as string) || 0;
    const precoDT    = parseFloat(formData.get("precoDT") as string) || 0;

    const cliente = await db.cliente.findUnique({ where: { id: clienteId } });
    const fazenda = cliente?.fazenda ?? cliente?.nome ?? "";

    if (te > 0 && precoTE > 0) {
      await db.faturamento.create({
        data: { data: dataOpu, fazenda, clienteId, produto: "FRESCO", numUnidades: te, valorUnitario: precoTE, vencimento, status: "A_VENCER" },
      });
    }
    if (vt > 0 && precoVT > 0) {
      await db.faturamento.create({
        data: { data: dataOpu, fazenda, clienteId, produto: "VT", numUnidades: vt, valorUnitario: precoVT, vencimento, status: "A_VENCER" },
      });
    }
    if (dt > 0 && precoDT > 0) {
      await db.faturamento.create({
        data: { data: dataOpu, fazenda, clienteId, produto: "DT", numUnidades: dt, valorUnitario: precoDT, vencimento, status: "A_VENCER" },
      });
    }

    revalidatePath("/faturamento");
  }

  revalidatePath("/pive");
  revalidatePath("/");
}

export async function excluirSessaoPive(id: number) {
  const db = await getDb();
  await db.sessaoPive.delete({ where: { id } });
  revalidatePath("/pive");
  revalidatePath("/");
}

export async function editarSessao(id: number, formData: FormData) {
  const dataOpu          = new Date(formData.get("dataOpu") as string);
  const doadoraId        = parseInt(formData.get("doadoraId") as string);
  const touroId          = parseInt(formData.get("touroId") as string);
  const clienteId        = parseInt(formData.get("clienteId") as string);
  const oocitosTotal     = parseInt(formData.get("oocitosTotal") as string) || 0;
  const oocitosviaveis   = parseInt(formData.get("oocitosviaveis") as string);
  const oocitosCiv       = parseInt(formData.get("oocitosCiv") as string);
  const clivados         = parseInt(formData.get("clivados") as string) || 0;
  const previa           = parseInt(formData.get("previa")   as string) || 0;
  const embProduzidos    = parseInt(formData.get("embProduzidos") as string);
  const embEnviadosCampo = parseInt(formData.get("embEnviadosCampo") as string);
  const te               = parseInt(formData.get("te") as string);
  const vt               = parseInt(formData.get("vt") as string);
  const dt               = parseInt(formData.get("dt") as string);

  const db = await getDb();

  // Lê partida do estoque selecionado (sem alterar saldo — apenas vincula a partida)
  const estoqueSemenId = parseInt(formData.get("estoqueSemenId") as string) || 0;
  let partida: string | null = null;
  if (estoqueSemenId > 0) {
    const estoqueInfo = await db.estoqueSemen.findUnique({ where: { id: estoqueSemenId }, select: { partida: true } });
    partida = estoqueInfo?.partida ?? null;
  }

  await db.sessaoPive.update({
    where: { id },
    data: { dataOpu, doadoraId, touroId, clienteId, oocitosTotal, oocitosviaveis, oocitosCiv, clivados, previa, embProduzidos, embEnviadosCampo, te, vt, dt, partida },
  });

  revalidatePath("/pive");
  revalidatePath("/");
}
