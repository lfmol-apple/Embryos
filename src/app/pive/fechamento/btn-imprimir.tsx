"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface Props {
  data: string;
  clienteId: number;
  modoAtual: string;
}

export function BotoesPDF({ data, clienteId, modoAtual }: Props) {
  const base = `/api/fechamento-pdf?data=${data}&clienteId=${clienteId}`;
  return (
    <div className="flex gap-2 print:hidden">
      <Link href={`${base}&modo=producao`} target="_blank">
        <Button size="sm" variant={modoAtual === "producao" ? "default" : "outline"}
          className={modoAtual === "producao" ? "bg-green-700 hover:bg-green-800" : ""}>
          <Download size={14} className="mr-2" />
          PDF Produção
        </Button>
      </Link>
      <Link href={`${base}&modo=previa`} target="_blank">
        <Button size="sm" variant={modoAtual === "previa" ? "default" : "outline"}
          className={modoAtual === "previa" ? "bg-blue-700 hover:bg-blue-800" : ""}>
          <Download size={14} className="mr-2" />
          PDF Prévia
        </Button>
      </Link>
    </div>
  );
}
