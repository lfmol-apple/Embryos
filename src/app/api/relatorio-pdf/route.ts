import { NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import { getDb } from "@/lib/db";
import { RelatorioPDF } from "@/app/relatorios/relatorio-pdf";
import fs from "fs";
import path from "path";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo        = searchParams.get("tipo")        ?? "";
  const entidadeId  = searchParams.get("entidadeId")  ?? "";
  const dataInicio  = searchParams.get("dataInicio")  ?? "";
  const dataFim     = searchParams.get("dataFim")     ?? "";
  const modo        = searchParams.get("modo")        ?? "";

  if (!tipo || !entidadeId) {
    return new Response("Parâmetros inválidos", { status: 400 });
  }

  const id = parseInt(entidadeId) || 0;

  const dateFilter = (dataInicio || dataFim)
    ? {
        ...(dataInicio ? { gte: new Date(dataInicio) }               : {}),
        ...(dataFim    ? { lte: new Date(dataFim + "T23:59:59Z") }   : {}),
      }
    : undefined;

  const db = await getDb();

  const [doadoras, touros, clientes] = await Promise.all([
    db.doadora.findMany({ select: { id: true, nome: true, rgd: true } }),
    db.touro.findMany({   select: { id: true, nome: true, rgd: true } }),
    db.cliente.findMany({ select: { id: true, nome: true } }),
  ]);

  let titulo = "";
  if      (tipo === "doadora")    { const d = doadoras.find((x) => x.id === id); titulo = `Doadora: ${d?.rgd ? `${d.rgd} — ` : ""}${d?.nome ?? ""}`; }
  else if (tipo === "touro")      { const t = touros.find((x)   => x.id === id); titulo = `Touro: ${t?.rgd ? `${t.rgd} — ` : ""}${t?.nome ?? ""}`; }
  else if (tipo === "cliente")    { const c = clientes.find((x) => x.id === id); titulo = `Cliente: ${c?.nome ?? ""}`; }
  else if (tipo === "tecnicoopu") titulo = `Técnico OPU: ${entidadeId}`;
  else if (tipo === "labcampo")   titulo = `Lab. Campo: ${entidadeId}`;

  const sessoes = await db.sessaoPive.findMany({
    where: {
      ...(tipo === "doadora"    ? { doadoraId:  id }         : {}),
      ...(tipo === "touro"      ? { touroId:    id }         : {}),
      ...(tipo === "cliente"    ? { clienteId:  id }         : {}),
      ...(tipo === "tecnicoopu" ? { tecnicoOpu: entidadeId } : {}),
      ...(tipo === "labcampo"   ? { labCampo:   entidadeId } : {}),
      ...(dateFilter            ? { dataOpu: dateFilter }    : {}),
    },
    include: { doadora: true, touro: true, cliente: true },
    orderBy: { dataOpu: "asc" },
  });

  if (sessoes.length === 0) {
    return new Response("Nenhuma sessão encontrada", { status: 404 });
  }

  let logoBase64: string | null = null;
  try {
    const logoFile = fs.readFileSync(path.join(process.cwd(), "public", "logo-progene.png"));
    logoBase64 = `data:image/png;base64,${logoFile.toString("base64")}`;
  } catch {
    // logo não encontrado — PDF gerado sem logo
  }

  const element = createElement(RelatorioPDF, {
    titulo,
    sessoes,
    tipo,
    modo,
    dataInicio: dataInicio || undefined,
    dataFim:    dataFim    || undefined,
    logoBase64,
  }) as unknown as ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);

  const entitySlug = titulo.replace(/[^a-zA-Z0-9À-ÿ\s]/g, "").replace(/\s+/g, "-").slice(0, 40);
  const nomeArquivo = `Relatorio-Performance-${entitySlug}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="${nomeArquivo}"`,
    },
  });
}
