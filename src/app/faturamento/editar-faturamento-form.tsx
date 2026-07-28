"use client";

import { useState } from "react";
import { editarFaturamento } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Cliente, Faturamento } from "@/generated/prisma";

const PRODUTOS = ["FRESCO", "VT", "DT", "OUTRO"];

function toDateInputValue(d: Date | string): string {
  return new Date(d).toISOString().substring(0, 10);
}

function computeStatusDisplay(status: string, vencimento: Date | string): "PAGO" | "VENCIDO" | "A_VENCER" {
  if (status === "PAGO") return "PAGO";
  return new Date(vencimento) < new Date() ? "VENCIDO" : "A_VENCER";
}

type StatusDisplay = "A_VENCER" | "VENCIDO" | "PAGO";

const STATUS_OPTS: { value: StatusDisplay; label: string; cor: string; ativo: string }[] = [
  { value: "A_VENCER", label: "A Vencer", cor: "border-sky-200 text-sky-700 hover:bg-sky-50",         ativo: "bg-sky-600 text-white border-sky-600" },
  { value: "VENCIDO",  label: "Vencido",  cor: "border-red-200 text-red-700 hover:bg-red-50",          ativo: "bg-red-600 text-white border-red-600" },
  { value: "PAGO",     label: "Pago",     cor: "border-emerald-200 text-emerald-700 hover:bg-emerald-50", ativo: "bg-emerald-600 text-white border-emerald-600" },
];

type Props = {
  faturamento: Faturamento;
  clientes: Cliente[];
  onDone: () => void;
};

export function EditarFaturamentoForm({ faturamento, clientes, onDone }: Props) {
  const [clienteId, setClienteId] = useState(String(faturamento.clienteId));
  const [produto,   setProduto]   = useState(faturamento.produto);
  const [statusSel, setStatusSel] = useState<StatusDisplay>(
    computeStatusDisplay(faturamento.status, faturamento.vencimento)
  );

  // Status enviado ao servidor: VENCIDO e A_VENCER ambos gravam "A_VENCER"
  const statusParaGravar = statusSel === "PAGO" ? "PAGO" : "A_VENCER";

  async function handleSubmit(formData: FormData) {
    formData.set("clienteId", clienteId);
    formData.set("produto",   produto);
    formData.set("status",    statusParaGravar);
    await editarFaturamento(faturamento.id, formData);
    onDone();
  }

  return (
    <form action={handleSubmit} className="grid grid-cols-2 gap-4">
      {/* Status toggle */}
      <div className="col-span-2">
        <Label className="mb-2 block">Status</Label>
        <div className="flex gap-2">
          {STATUS_OPTS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusSel(opt.value)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${statusSel === opt.value ? opt.ativo : opt.cor}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {statusSel === "VENCIDO" && (
          <p className="text-xs text-slate-400 mt-1">
            Calculado automaticamente — ajuste a data de vencimento se necessário.
          </p>
        )}
      </div>

      {/* Data de pagamento — só quando Pago */}
      {statusSel === "PAGO" && (
        <div className="col-span-2">
          <Label>Data de Pagamento</Label>
          <Input
            type="date"
            name="dataPagamento"
            defaultValue={faturamento.dataPagamento ? toDateInputValue(faturamento.dataPagamento) : toDateInputValue(new Date())}
          />
        </div>
      )}

      <div>
        <Label>Data Emissão</Label>
        <Input type="date" name="data" required defaultValue={toDateInputValue(faturamento.data)} />
      </div>
      <div>
        <Label>Vencimento</Label>
        <Input type="date" name="vencimento" required defaultValue={toDateInputValue(faturamento.vencimento)} />
      </div>

      <div className="col-span-2">
        <Label>Cliente</Label>
        <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "")}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>
            {clientes.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="col-span-2">
        <Label>Fazenda</Label>
        <Input name="fazenda" placeholder="Nome da fazenda" defaultValue={faturamento.fazenda ?? ""} />
      </div>

      <div>
        <Label>Produto</Label>
        <Select value={produto} onValueChange={(v) => setProduto(v ?? "")}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            {PRODUTOS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>N° Unidades</Label>
        <Input type="number" name="numUnidades" min={1} required defaultValue={faturamento.numUnidades} />
      </div>

      <div className="col-span-2">
        <Label>Valor Unitário (R$)</Label>
        <Input type="number" name="valorUnitario" min={0} step="0.01" required defaultValue={faturamento.valorUnitario} />
      </div>

      <div className="col-span-2 flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>Cancelar</Button>
        <Button type="submit">Salvar alterações</Button>
      </div>
    </form>
  );
}
