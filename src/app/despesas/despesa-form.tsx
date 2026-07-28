"use client";

import { useState } from "react";
import { criarDespesa } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

const CENTROS = [
  { value: "RH",           label: "RH" },
  { value: "MEIOS",        label: "Meios de Cultura" },
  { value: "DESCARTAVEIS", label: "Descartáveis" },
  { value: "ALUGUEL",      label: "Aluguel" },
  { value: "GASES",        label: "Gases" },
  { value: "OUTROS",       label: "Outros" },
];

export function DespesaForm() {
  const [open, setOpen] = useState(false);
  const [centroCusto, setCentroCusto] = useState("");

  async function handleSubmit(formData: FormData) {
    formData.set("centroCusto", centroCusto);
    await criarDespesa(formData);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus size={16} className="mr-1" /> Nova Despesa
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Despesa</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="grid grid-cols-2 gap-4">
          <div>
            <Label>Data</Label>
            <Input type="date" name="data" required />
          </div>
          <div>
            <Label>Vencimento</Label>
            <Input type="date" name="vencimento" />
          </div>

          <div className="col-span-2">
            <Label>Centro de Custo</Label>
            <Select value={centroCusto} onValueChange={(v) => setCentroCusto(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {CENTROS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label>Motivo / Descrição</Label>
            <Input name="motivo" placeholder="Ex: Zebuembryo, Spectrun..." required />
          </div>

          <div>
            <Label>N° Unidades</Label>
            <Input type="number" name="numUnidades" min={1} required defaultValue={1} />
          </div>
          <div>
            <Label>Valor Unitário (R$)</Label>
            <Input type="number" name="valorUnitario" min={0} step="0.01" required />
          </div>

          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
