"use client";

import { marcarDespesaPaga, excluirDespesa } from "./actions";
import { Button } from "@/components/ui/button";
import { CheckCircle, Trash2 } from "lucide-react";

export function BtnDespesaAcoes({ id, status }: { id: number; status: string }) {
  return (
    <div className="flex gap-1">
      {status !== "PAGO" && (
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-400 hover:text-emerald-600"
          title="Marcar como pago"
          onClick={() => { if (confirm("Marcar como pago?")) marcarDespesaPaga(id); }}
        >
          <CheckCircle size={14} />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="text-slate-400 hover:text-red-500"
        onClick={() => { if (confirm("Excluir esta despesa?")) excluirDespesa(id); }}
      >
        <Trash2 size={14} />
      </Button>
    </div>
  );
}
