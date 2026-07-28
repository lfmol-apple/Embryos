"use client";

import { useState } from "react";
import { criarCliente, criarDoadora, criarTouro } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import type { Cliente } from "@/generated/prisma";

interface Props {
  clientes: Cliente[];
}

function ClienteDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Plus size={14} className="mr-1" /> Cliente
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Novo Cliente</DialogTitle></DialogHeader>
        <form action={async (fd) => { await criarCliente(fd); setOpen(false); }} className="flex flex-col gap-3">
          <div>
            <Label>Nome fantasia</Label>
            <Input name="nome" required />
          </div>
          <div>
            <Label>Razão social</Label>
            <Input name="razaoSocial" />
          </div>
          <div>
            <Label>Fazenda</Label>
            <Input name="fazenda" />
          </div>
          <div>
            <Label>Endereço</Label>
            <Input name="endereco" />
          </div>
          <div>
            <Label>Telefone</Label>
            <Input name="telefone" placeholder="(00) 00000-0000" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DoadoraDialog({ clientes }: Props) {
  const [open, setOpen] = useState(false);
  const [clienteId, setClienteId] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Plus size={14} className="mr-1" /> Doadora
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Nova Doadora</DialogTitle></DialogHeader>
        <form
          action={async (fd) => {
            if (clienteId) fd.set("clienteId", clienteId);
            await criarDoadora(fd);
            setOpen(false);
            setClienteId("");
          }}
          className="flex flex-col gap-3"
        >
          <div><Label>RGD</Label><Input name="rgd" required /></div>
          <div><Label>Nome</Label><Input name="nome" required /></div>
          <div><Label>Raça</Label><Input name="raca" required /></div>
          <div>
            <Label>Proprietário (Cliente)</Label>
            <Select value={clienteId} onValueChange={(v) => setClienteId(v === "none" ? "" : (v ?? ""))}>
              <SelectTrigger><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Nenhum —</SelectItem>
                {clientes.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TouroDialog() {
  const [open, setOpen] = useState(false);
  const [tipoSemen, setTipoSemen] = useState("CONVENCIONAL");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Plus size={14} className="mr-1" /> Touro
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Novo Touro</DialogTitle></DialogHeader>
        <form
          action={async (fd) => {
            fd.set("tipoSemen", tipoSemen);
            await criarTouro(fd);
            setOpen(false);
          }}
          className="flex flex-col gap-3"
        >
          <div><Label>RGD</Label><Input name="rgd" required /></div>
          <div><Label>Nome</Label><Input name="nome" required /></div>
          <div><Label>Raça</Label><Input name="raca" required /></div>
          <div>
            <Label>Tipo de Sêmen</Label>
            <div className="flex gap-2 mt-1">
              {["CONVENCIONAL", "SEXADO"].map((t) => (
                <button key={t} type="button"
                  onClick={() => setTipoSemen(t)}
                  className={`flex-1 text-xs px-3 py-2 rounded-md border transition-colors ${tipoSemen === t ? "bg-green-600 text-white border-green-600" : "bg-white text-slate-600 border-slate-200 hover:border-green-400"}`}>
                  {t === "CONVENCIONAL" ? "Convencional" : "Sexado"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CadastroForms({ clientes }: Props) {
  return (
    <div className="flex gap-3">
      <ClienteDialog />
      <DoadoraDialog clientes={clientes} />
      <TouroDialog />
    </div>
  );
}
