"use client";

import { useState } from "react";
import { editarDespesa } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Despesa } from "@/generated/prisma";

const CENTROS = [
  { value: "RH",           label: "RH" },
  { value: "MEIOS",        label: "Meios de Cultura" },
  { value: "DESCARTAVEIS", label: "Descartáveis" },
  { value: "ALUGUEL",      label: "Aluguel" },
  { value: "GASES",        label: "Gases" },
  { value: "OUTROS",       label: "Outros" },
];

function toDateInputValue(d: Date | string | null): string {
  if (!d) return "";
  return new Date(d).toISOString().substring(0, 10);
}

type Props = {
  despesa: Despesa;
  onDone: () => void;
};

export function EditarDespesaForm({ despesa, onDone }: Props) {
  const [centroCusto, setCentroCusto] = useState(despesa.centroCusto);

  async function handleSubmit(formData: FormData) {
    formData.set("centroCusto", centroCusto);
    await editarDespesa(despesa.id, formData);
    onDone();
  }

  return (
    <form action={handleSubmit} className="grid grid-cols-2 gap-4">
      <div>
        <Label>Data</Label>
        <Input type="date" name="data" required defaultValue={toDateInputValue(despesa.data)} />
      </div>
      <div>
        <Label>Vencimento</Label>
        <Input type="date" name="vencimento" defaultValue={toDateInputValue(despesa.vencimento)} />
      </div>

      <div className="col-span-2">
        <Label>Centro de Custo</Label>
        <Select value={centroCusto} onValueChange={(v) => setCentroCusto(v ?? "")}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>
            {CENTROS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="col-span-2">
        <Label>Motivo / Descrição</Label>
        <Input name="motivo" required defaultValue={despesa.motivo} />
      </div>

      <div>
        <Label>N° Unidades</Label>
        <Input type="number" name="numUnidades" min={1} required defaultValue={despesa.numUnidades} />
      </div>
      <div>
        <Label>Valor Unitário (R$)</Label>
        <Input type="number" name="valorUnitario" min={0} step="0.01" required defaultValue={despesa.valorUnitario} />
      </div>

      <div className="col-span-2 flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>Cancelar</Button>
        <Button type="submit">Salvar alterações</Button>
      </div>
    </form>
  );
}
