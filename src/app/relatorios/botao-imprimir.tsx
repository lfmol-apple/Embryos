"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

function BotaoInterno() {
  const params      = useSearchParams();
  const tipo        = params.get("tipo")        ?? "";
  const entidadeId  = params.get("entidadeId")  ?? "";
  const dataInicio  = params.get("dataInicio")  ?? "";
  const dataFim     = params.get("dataFim")     ?? "";
  const modo        = params.get("modo")        ?? "";

  const qs = new URLSearchParams();
  if (tipo)       qs.set("tipo",       tipo);
  if (entidadeId) qs.set("entidadeId", entidadeId);
  if (dataInicio) qs.set("dataInicio", dataInicio);
  if (dataFim)    qs.set("dataFim",    dataFim);
  if (modo)       qs.set("modo",       modo);

  return (
    <Link href={`/api/relatorio-pdf?${qs.toString()}`} target="_blank" className="print:hidden">
      <Button size="sm" variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
        <Download size={14} className="mr-2" />
        Download PDF
      </Button>
    </Link>
  );
}

export function BotaoImprimir() {
  return (
    <Suspense>
      <BotaoInterno />
    </Suspense>
  );
}
