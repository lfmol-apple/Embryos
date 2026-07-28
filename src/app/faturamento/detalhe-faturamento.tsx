"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { marcarFaturamentoPago, reverterFaturamentoPendente, excluirFaturamento } from "./actions";
import { EditarFaturamentoForm } from "./editar-faturamento-form";
import { formatBRL, formatDate } from "@/lib/format";
import { ConfirmarAdmin } from "@/components/confirmar-admin";
import type { Cliente, Faturamento } from "@/generated/prisma";

type FaturamentoComCliente = Faturamento & { cliente: Cliente };

function computeStatus(status: string, vencimento: Date): "PAGO" | "VENCIDO" | "A_VENCER" {
  if (status === "PAGO") return "PAGO";
  return new Date(vencimento) < new Date() ? "VENCIDO" : "A_VENCER";
}

const STATUS_MAP = {
  PAGO:     { label: "Pago",     cls: "bg-emerald-100 text-emerald-700" },
  VENCIDO:  { label: "Vencido",  cls: "bg-red-100 text-red-700"        },
  A_VENCER: { label: "A Vencer", cls: "bg-sky-100 text-sky-700"        },
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  faturamento: FaturamentoComCliente;
  clientes: Cliente[];
  isEmpresaAdmin: boolean;
};

export function DetalheFaturamento({ open, onOpenChange, faturamento, clientes, isEmpresaAdmin }: Props) {
  const [editando, setEditando] = useState(false);

  const status   = computeStatus(faturamento.status, faturamento.vencimento);
  const badgeCfg = STATUS_MAP[status];
  const total    = faturamento.numUnidades * faturamento.valorUnitario;

  function handleFechar() {
    setEditando(false);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { setEditando(false); } onOpenChange(v); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 flex-wrap">
            <DialogTitle>Lançamento #{faturamento.id}</DialogTitle>
            <Badge className={`${badgeCfg.cls} border-0`}>{badgeCfg.label}</Badge>
            {status === "VENCIDO" && (
              <Badge className="bg-amber-100 text-amber-700 border-0">
                {Math.floor((Date.now() - new Date(faturamento.vencimento).getTime()) / 86400000)} dias em atraso
              </Badge>
            )}
          </div>
        </DialogHeader>

        {editando ? (
          <EditarFaturamentoForm
            faturamento={faturamento}
            clientes={clientes}
            onDone={handleFechar}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Cliente</p>
                <p className="font-medium">{faturamento.cliente.nome}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Fazenda</p>
                <p className="font-medium">{faturamento.fazenda || "—"}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Produto</p>
                <p className="font-medium">{faturamento.produto}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Data emissão</p>
                <p className="font-medium">{formatDate(faturamento.data)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Vencimento</p>
                <p className="font-medium">{formatDate(faturamento.vencimento)}</p>
              </div>
              {faturamento.dataPagamento && (
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wide">Data pagamento</p>
                  <p className="font-medium">{formatDate(faturamento.dataPagamento)}</p>
                </div>
              )}
            </div>

            <div className="rounded-lg bg-slate-50 p-4 text-center">
              <p className="text-sm text-slate-500 mb-1">
                {faturamento.numUnidades} × {formatBRL(faturamento.valorUnitario)}
              </p>
              <p className="text-2xl font-bold text-slate-800">{formatBRL(total)}</p>
            </div>

            <div className="flex gap-2 justify-end flex-wrap">
              {status !== "PAGO" && (
                isEmpresaAdmin ? (
                  <Button
                    variant="outline"
                    className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                    onClick={() => { if (confirm("Marcar como pago?")) { marcarFaturamentoPago(faturamento.id); handleFechar(); } }}
                  >
                    Marcar como Pago
                  </Button>
                ) : (
                  <ConfirmarAdmin descricao="marcar este faturamento como pago" onConfirmado={() => { marcarFaturamentoPago(faturamento.id); handleFechar(); }}>
                    <Button variant="outline" className="text-emerald-700 border-emerald-300 hover:bg-emerald-50">
                      Marcar como Pago
                    </Button>
                  </ConfirmarAdmin>
                )
              )}
              {status === "PAGO" && (
                isEmpresaAdmin ? (
                  <Button
                    variant="outline"
                    className="text-amber-700 border-amber-300 hover:bg-amber-50"
                    onClick={() => { if (confirm("Reverter para pendente (A Vencer)?")) { reverterFaturamentoPendente(faturamento.id); handleFechar(); } }}
                  >
                    Reverter para Pendente
                  </Button>
                ) : (
                  <ConfirmarAdmin descricao="reverter este faturamento para pendente" onConfirmado={() => { reverterFaturamentoPendente(faturamento.id); handleFechar(); }}>
                    <Button variant="outline" className="text-amber-700 border-amber-300 hover:bg-amber-50">
                      Reverter para Pendente
                    </Button>
                  </ConfirmarAdmin>
                )
              )}
              {isEmpresaAdmin ? (
                <Button variant="outline" onClick={() => setEditando(true)}>
                  Editar
                </Button>
              ) : (
                <ConfirmarAdmin descricao="editar este faturamento" onConfirmado={() => setEditando(true)}>
                  <Button variant="outline">Editar</Button>
                </ConfirmarAdmin>
              )}
              {isEmpresaAdmin ? (
                <Button
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50"
                  onClick={() => { if (confirm("Excluir este faturamento?")) { excluirFaturamento(faturamento.id); handleFechar(); } }}
                >
                  Excluir
                </Button>
              ) : (
                <ConfirmarAdmin descricao="excluir este faturamento" onConfirmado={() => { excluirFaturamento(faturamento.id); handleFechar(); }}>
                  <Button variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
                    Excluir
                  </Button>
                </ConfirmarAdmin>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
