"use client";

import { excluirSessaoPive } from "./actions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { ConfirmarAdmin } from "@/components/confirmar-admin";

export function BtnExcluirPive({ id, isEmpresaAdmin }: { id: number; isEmpresaAdmin: boolean }) {
  const btn = (
    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500">
      <Trash2 size={14} />
    </Button>
  );

  if (isEmpresaAdmin) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="text-slate-400 hover:text-red-500"
        onClick={() => { if (confirm("Excluir esta sessão?")) excluirSessaoPive(id); }}
      >
        <Trash2 size={14} />
      </Button>
    );
  }

  return (
    <ConfirmarAdmin descricao="excluir esta sessão PIVE" onConfirmado={() => excluirSessaoPive(id)}>
      {btn}
    </ConfirmarAdmin>
  );
}
