"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { criarEmpresaAdmin } from "./actions";
import { Plus } from "lucide-react";

export function NovaEmpresaForm() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="gap-1.5">
        <Plus size={14} /> Nova Empresa
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Nova empresa</h3>
        <form
          action={(fd) => startTransition(async () => { await criarEmpresaAdmin(fd); setOpen(false); })}
          className="flex flex-col gap-3"
        >
          <div>
            <Label className="text-xs mb-1 block">Nome *</Label>
            <Input name="nome" required className="h-9 text-sm" placeholder="Nome da empresa" />
          </div>
          <div>
            <Label className="text-xs mb-1 block">E-mail *</Label>
            <Input name="email" type="email" required className="h-9 text-sm" placeholder="admin@empresa.com" />
          </div>
          <div>
            <Label className="text-xs mb-1 block">Senha inicial *</Label>
            <Input name="senha" type="password" required minLength={8} className="h-9 text-sm" placeholder="mínimo 8 caracteres" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" name="isAdmin" value="1" id="isAdmin" />
            <Label htmlFor="isAdmin" className="text-xs cursor-pointer">Perfil administrador</Label>
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={pending} className="flex-1">
              {pending ? "Criando..." : "Criar"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
