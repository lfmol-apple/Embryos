"use client";

import { excluirSessaoPive } from "./actions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function BtnExcluirPive({ id }: { id: number }) {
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
