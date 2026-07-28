"use client";

import { marcarFaturamentoPago, excluirFaturamento } from "./actions";
import { Button } from "@/components/ui/button";
import { CheckCircle, Trash2 } from "lucide-react";

export function BtnFaturamentoAcoes({ id, status }: { id: number; status: string }) {
  return (
    <div className="flex gap-1">
      {status !== "PAGO" && (
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-400 hover:text-emerald-600"
          title="Marcar como pago"
          onClick={() => { if (confirm("Marcar como pago?")) marcarFaturamentoPago(id); }}
        >
          <CheckCircle size={14} />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="text-slate-400 hover:text-red-500"
        onClick={() => { if (confirm("Excluir este faturamento?")) excluirFaturamento(id); }}
      >
        <Trash2 size={14} />
      </Button>
    </div>
  );
}
