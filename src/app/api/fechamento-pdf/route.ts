import { NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import { getDb } from "@/lib/db";
import { FichaPDF } from "@/app/pive/fechamento/ficha-pdf";
import { formatDate } from "@/lib/format";
import fs from "fs";
import path from "path";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const dataStr      = searchParams.get("data");
  const clienteIdStr = searchParams.get("clienteId");
  const modo         = searchParams.get("modo") ?? "producao";

  if (!dataStr || !clienteIdStr) {
    return new Response("Parâmetros inválidos", { status: 400 });
  }

  const clienteId = parseInt(clienteIdStr);
  const inicio    = new Date(dataStr + "T00:00:00Z");
  const fim       = new Date(dataStr + "T23:59:59Z");

  const db = await getDb();
  const sessoes = await db.sessaoPive.findMany({
    where: { dataOpu: { gte: inicio, lte: fim }, clienteId },
    include: { doadora: true, touro: true, cliente: true },
    orderBy: { id: "asc" },
  });

  if (sessoes.length === 0) {
    return new Response("Nenhuma sessão encontrada", { status: 404 });
  }

  const cliente     = sessoes[0].cliente;
  const dataTeCongVt = sessoes[0].dataTeCongVt
    ? formatDate(sessoes[0].dataTeCongVt)
    : null;

  let logoBase64: string | null = null;
  try {
    const logoFile = fs.readFileSync(path.join(process.cwd(), "public", "logo-progene.png"));
    logoBase64 = `data:image/png;base64,${logoFile.toString("base64")}`;
  } catch {
    // logo não encontrado — PDF gerado sem logo
  }

  const element = createElement(FichaPDF, {
    sessoes,
    cliente,
    dataOpu:    formatDate(new Date(dataStr + "T12:00:00Z")),
    dataTeCongVt,
    tecnicoOpu: sessoes[0].tecnicoOpu ?? null,
    labCampo:   sessoes[0].labCampo   ?? null,
    logoBase64,
    modo,
  }) as unknown as ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);
  const nomeArquivo = `Fechamento-OPU-${dataStr}-${cliente.nome.replace(/\s+/g, "-")}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="${nomeArquivo}"`,
    },
  });
}
