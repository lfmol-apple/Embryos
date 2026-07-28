"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { ativarEmpresa, desativarEmpresa, excluirEmpresa, redefinirSenha } from "./actions";
import { CheckCircle, XCircle, Trash2, Key } from "lucide-react";

export function BotoesEmpresa({ id, ativo }: { id: number; ativo: boolean }) {
  const [pending, startTransition] = useTransition();
  const [showSenha, setShowSenha] = useState(false);
  const [nova, setNova] = useState("");

  return (
    <div className="flex items-center justify-end gap-1.5">
      {ativo ? (
        <Button
          size="sm" variant="outline"
          className="h-7 text-xs text-amber-600 border-amber-200 hover:bg-amber-50"
          disabled={pending}
          onClick={() => startTransition(() => desativarEmpresa(id))}
        >
          <XCircle size={12} className="mr-1" /> Desativar
        </Button>
      ) : (
        <Button
          size="sm" variant="outline"
          className="h-7 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
          disabled={pending}
          onClick={() => startTransition(() => ativarEmpresa(id))}
        >
          <CheckCircle size={12} className="mr-1" /> Ativar
        </Button>
      )}

      <Button
        size="sm" variant="outline"
        className="h-7 text-xs"
        onClick={() => setShowSenha((s) => !s)}
      >
        <Key size={12} />
      </Button>

      {showSenha && (
        <form
          action={async (fd) => {
            await redefinirSenha(id, fd);
            setNova(""); setShowSenha(false);
          }}
          className="flex gap-1"
        >
          <input
            name="senha" type="password" placeholder="nova senha" minLength={8}
            value={nova} onChange={(e) => setNova(e.target.value)}
            className="h-7 px-2 text-xs border rounded w-28"
            required
          />
          <Button size="sm" type="submit" className="h-7 text-xs">OK</Button>
        </form>
      )}

      <Button
        size="sm" variant="outline"
        className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
        disabled={pending}
        onClick={() => {
          if (confirm(`Excluir empresa #${id}? Esta ação não pode ser desfeita.`)) {
            startTransition(() => excluirEmpresa(id));
          }
        }}
      >
        <Trash2 size={12} />
      </Button>
    </div>
  );
}
