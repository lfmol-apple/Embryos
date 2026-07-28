"use client";

import { useState } from "react";
import { criarEstoqueSemen } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import type { Touro, Cliente } from "@/generated/prisma";

type Props = { touros: Touro[]; clientes: Cliente[] };

export function SemenForm({ touros, clientes }: Props) {
  const [open, setOpen] = useState(false);
  const [touroId, setTouroId] = useState("");
  const [clienteId, setClienteId] = useState("_nenhum");
  const [tipoSemen, setTipoSemen] = useState("CONVENCIONAL");
  const [tipoPartida, setTipoPartida] = useState("NACIONAL");

  async function handleSubmit(fd: FormData) {
    fd.set("touroId", touroId);
    fd.set("tipoSemen", tipoSemen);
    fd.set("clienteId", clienteId === "_nenhum" ? "" : clienteId);
    fd.set("tipoPartida", tipoPartida);
    await criarEstoqueSemen(fd);
    setOpen(false);
    setTouroId("");
    setClienteId("_nenhum");
    setTipoSemen("CONVENCIONAL");
    setTipoPartida("NACIONAL");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus size={16} className="mr-1" /> Nova Entrada
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Entrada de Sêmen</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="grid grid-cols-2 gap-4">

          <div className="col-span-2">
            <Label>Touro</Label>
            <Select value={touroId} onValueChange={(v) => setTouroId(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione o touro" /></SelectTrigger>
              <SelectContent>
                {touros.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.nome} ({t.raca})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label>Cliente (dono do sêmen)</Label>
            <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "_nenhum")}>
              <SelectTrigger><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_nenhum">Sem cliente</SelectItem>
                {clientes.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label>Tipo de Sêmen</Label>
            <div className="flex gap-2 mt-1">
              {["CONVENCIONAL", "SEXADO"].map((t) => (
                <button key={t} type="button"
                  onClick={() => setTipoSemen(t)}
                  className={`flex-1 text-sm px-3 py-2 rounded-md border transition-colors ${tipoSemen === t ? "bg-green-600 text-white border-green-600" : "bg-white text-slate-600 border-slate-200 hover:border-green-400"}`}>
                  {t === "CONVENCIONAL" ? "Convencional" : "Sexado"}
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-2">
            <Label>Partida</Label>
            <div className="flex gap-2 mt-1 mb-2">
              {["NACIONAL", "INTERNACIONAL"].map((t) => (
                <button key={t} type="button"
                  onClick={() => setTipoPartida(t)}
                  className={`flex-1 text-xs px-3 py-1.5 rounded-md border transition-colors ${tipoPartida === t ? "bg-slate-700 text-white border-slate-700" : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"}`}>
                  {t === "NACIONAL" ? "Nacional (data)" : "Internacional (código)"}
                </button>
              ))}
            </div>
            {tipoPartida === "NACIONAL" ? (
              <Input type="date" name="partida" />
            ) : (
              <Input name="partida" placeholder="Ex: 123456" maxLength={10} className="font-mono" />
            )}
          </div>

          <div>
            <Label>Nº de Palhetas</Label>
            <Input type="number" name="numPalhetas" min={1} required defaultValue={1} />
          </div>

          <div>
            <Label>Botijão</Label>
            <Input name="botijao" placeholder="Ex: B-01" required />
          </div>

          <div>
            <Label>Caneco</Label>
            <Input name="caneco" placeholder="Ex: C-1" required />
          </div>

          <div>
            <Label>Rack</Label>
            <Input name="rack" placeholder="Ex: R-2" required />
          </div>

          <div className="col-span-2">
            <Label>Observações</Label>
            <Input name="observacoes" placeholder="Opcional..." />
          </div>

          <div className="col-span-2 flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
