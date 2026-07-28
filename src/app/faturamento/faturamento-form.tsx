"use client";

import { useState } from "react";
import { criarFaturamento } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import type { Cliente } from "@/generated/prisma";

const PRODUTOS = ["FRESCO", "VT", "DT"];

type ItemLinha = { produto: string; numUnidades: string; valorUnitario: string };

const itemVazio = (): ItemLinha => ({ produto: "", numUnidades: "1", valorUnitario: "" });

export function FaturamentoForm({ clientes }: { clientes: Cliente[] }) {
  const [open, setOpen] = useState(false);
  const [clienteId, setClienteId] = useState("");
  const [itens, setItens] = useState<ItemLinha[]>([itemVazio()]);

  function setItem(i: number, campo: keyof ItemLinha, valor: string) {
    setItens((prev) => prev.map((it, idx) => idx === i ? { ...it, [campo]: valor } : it));
  }

  function addItem() { setItens((prev) => [...prev, itemVazio()]); }

  function removeItem(i: number) {
    setItens((prev) => prev.filter((_, idx) => idx !== i));
  }

  function resetForm() {
    setClienteId("");
    setItens([itemVazio()]);
  }

  async function handleSubmit(formData: FormData) {
    formData.set("clienteId", clienteId);
    formData.set("itens", JSON.stringify(itens));
    await criarFaturamento(formData);
    setOpen(false);
    resetForm();
  }

  const totalGeral = itens.reduce((s, it) => {
    const val = parseFloat(it.valorUnitario) || 0;
    const qtd = parseInt(it.numUnidades) || 0;
    return s + val * qtd;
  }, 0);

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger render={<Button />}>
        <Plus size={16} className="mr-1" /> Novo Faturamento
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo Faturamento</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="flex flex-col gap-4">
          {/* Cabeçalho */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Data</Label>
              <Input type="date" name="data" required />
            </div>
            <div>
              <Label>Vencimento</Label>
              <Input type="date" name="vencimento" required />
            </div>
          </div>

          <div>
            <Label>Cliente</Label>
            <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {clientes.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Fazenda</Label>
            <Input name="fazenda" placeholder="Nome da fazenda (opcional)" />
          </div>

          {/* Linhas de produto */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Produtos</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem} className="h-7 text-xs">
                <Plus size={12} className="mr-1" /> Adicionar linha
              </Button>
            </div>

            <div className="space-y-2">
              {/* Header */}
              <div className="grid grid-cols-[1fr_5rem_7rem_2rem] gap-2">
                <span className="text-xs text-slate-500 font-medium">Produto</span>
                <span className="text-xs text-slate-500 font-medium">Qtd</span>
                <span className="text-xs text-slate-500 font-medium">Valor unit. (R$)</span>
                <span />
              </div>

              {itens.map((it, i) => (
                <div key={i} className="grid grid-cols-[1fr_5rem_7rem_2rem] gap-2 items-center">
                  <Select value={it.produto} onValueChange={(v) => setItem(i, "produto", v ?? "")} required>
                    <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Tipo" /></SelectTrigger>
                    <SelectContent>
                      {PRODUTOS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      <SelectItem value="OUTRO">Outro</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    type="number"
                    min={1}
                    className="h-8 text-sm"
                    value={it.numUnidades}
                    onChange={(e) => setItem(i, "numUnidades", e.target.value)}
                    required
                  />

                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="0,00"
                    className="h-8 text-sm"
                    value={it.valorUnitario}
                    onChange={(e) => setItem(i, "valorUnitario", e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    disabled={itens.length === 1}
                    className="text-slate-300 hover:text-red-500 disabled:opacity-30 flex items-center justify-center"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {itens.length > 1 && (
              <div className="mt-2 text-right text-sm text-slate-600 font-medium">
                Total: R$ {totalGeral.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm(); }}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
