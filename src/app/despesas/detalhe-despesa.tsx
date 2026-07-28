"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { marcarDespesaPaga, excluirDespesa } from "./actions";
import { EditarDespesaForm } from "./editar-despesa-form";
import { formatBRL, formatDate } from "@/lib/format";
import { ConfirmarAdmin } from "@/components/confirmar-admin";
import type { Despesa } from "@/generated/prisma";

const LABELS_CENTRO: Record<string, string> = {
  RH: "RH", MEIOS: "Meios de Cultura", DESCARTAVEIS: "Descartáveis",
  ALUGUEL: "Aluguel", GASES: "Gases", OUTROS: "Outros",
};

function computeStatus(status: string, vencimento: Date | null): "PAGO" | "VENCIDO" | "A_PAGAR" {
  if (status === "PAGO") return "PAGO";
  if (vencimento && new Date(vencimento) < new Date()) return "VENCIDO";
  return "A_PAGAR";
}

const STATUS_MAP = {
  PAGO:    { label: "Pago",     cls: "bg-emerald-100 text-emerald-700" },
  VENCIDO: { label: "Vencido",  cls: "bg-red-100 text-red-700"        },
  A_PAGAR: { label: "A Pagar",  cls: "bg-amber-100 text-amber-700"    },
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  despesa: Despesa;
  isEmpresaAdmin: boolean;
};

export function DetalheDespesa({ open, onOpenChange, despesa, isEmpresaAdmin }: Props) {
  const [editando, setEditando] = useState(false);

  const status   = computeStatus(despesa.status, despesa.vencimento);
  const badgeCfg = STATUS_MAP[status];
  const total    = despesa.numUnidades * despesa.valorUnitario;

  function handleFechar() {
    setEditando(false);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) setEditando(false); onOpenChange(v); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle>Despesa #{despesa.id}</DialogTitle>
            <Badge className={`${badgeCfg.cls} border-0`}>{badgeCfg.label}</Badge>
          </div>
        </DialogHeader>

        {editando ? (
          <EditarDespesaForm despesa={despesa} onDone={handleFechar} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Centro de Custo</p>
                <p className="font-medium">{LABELS_CENTRO[despesa.centroCusto] ?? despesa.centroCusto}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Motivo</p>
                <p className="font-medium">{despesa.motivo}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Data</p>
                <p className="font-medium">{formatDate(despesa.data)}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wide">Vencimento</p>
                <p className="font-medium">{despesa.vencimento ? formatDate(despesa.vencimento) : "—"}</p>
              </div>
              {despesa.dataPagamento && (
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wide">Data Pagamento</p>
                  <p className="font-medium">{formatDate(despesa.dataPagamento)}</p>
                </div>
              )}
            </div>

            <div className="rounded-lg bg-slate-50 p-4 text-center">
              <p className="text-sm text-slate-500 mb-1">
                {despesa.numUnidades} × {formatBRL(despesa.valorUnitario)}
              </p>
              <p className="text-2xl font-bold text-slate-800">{formatBRL(total)}</p>
            </div>

            <div className="flex gap-2 justify-end flex-wrap">
              {status !== "PAGO" && (
                isEmpresaAdmin ? (
                  <Button
                    variant="outline"
                    className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                    onClick={() => { if (confirm("Marcar como pago?")) { marcarDespesaPaga(despesa.id); handleFechar(); } }}
                  >
                    Marcar como Pago
                  </Button>
                ) : (
                  <ConfirmarAdmin descricao="marcar esta despesa como paga" onConfirmado={() => { marcarDespesaPaga(despesa.id); handleFechar(); }}>
                    <Button variant="outline" className="text-emerald-700 border-emerald-300 hover:bg-emerald-50">
                      Marcar como Pago
                    </Button>
                  </ConfirmarAdmin>
                )
              )}
              {isEmpresaAdmin ? (
                <Button variant="outline" onClick={() => setEditando(true)}>
                  Editar
                </Button>
              ) : (
                <ConfirmarAdmin descricao="editar esta despesa" onConfirmado={() => setEditando(true)}>
                  <Button variant="outline">Editar</Button>
                </ConfirmarAdmin>
              )}
              {isEmpresaAdmin ? (
                <Button
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50"
                  onClick={() => { if (confirm("Excluir esta despesa?")) { excluirDespesa(despesa.id); handleFechar(); } }}
                >
                  Excluir
                </Button>
              ) : (
                <ConfirmarAdmin descricao="excluir esta despesa" onConfirmado={() => { excluirDespesa(despesa.id); handleFechar(); }}>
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
