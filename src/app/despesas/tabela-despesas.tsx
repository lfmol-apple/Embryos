"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatBRL, formatDate } from "@/lib/format";
import { DetalheDespesa } from "./detalhe-despesa";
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

type Props = { despesas: Despesa[]; isEmpresaAdmin: boolean };

export function TabelaDespesas({ despesas, isEmpresaAdmin }: Props) {
  const [selected, setSelected] = useState<Despesa | null>(null);

  const totalGeral = despesas.reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="text-xs">
            <TableHead className="w-24 whitespace-nowrap">Data</TableHead>
            <TableHead className="w-32">Centro</TableHead>
            <TableHead>Motivo</TableHead>
            <TableHead className="text-right w-28 whitespace-nowrap">Total</TableHead>
            <TableHead className="w-24 whitespace-nowrap">Vencimento</TableHead>
            <TableHead className="w-24">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {despesas.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-400 py-8">
                Nenhuma despesa encontrada
              </TableCell>
            </TableRow>
          ) : (
            <>
              {despesas.map((d) => {
                const s      = computeStatus(d.status, d.vencimento);
                const badge  = STATUS_MAP[s];
                return (
                  <TableRow
                    key={d.id}
                    className="cursor-pointer hover:bg-slate-50 text-xs"
                    onClick={() => setSelected(d)}
                  >
                    <TableCell className="whitespace-nowrap">{formatDate(d.data)}</TableCell>
                    <TableCell>{LABELS_CENTRO[d.centroCusto] ?? d.centroCusto}</TableCell>
                    <TableCell className="max-w-xs truncate">{d.motivo}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">{formatBRL(d.numUnidades * d.valorUnitario)}</TableCell>
                    <TableCell className="whitespace-nowrap">{d.vencimento ? formatDate(d.vencimento) : "—"}</TableCell>
                    <TableCell>
                      <Badge className={`${badge.cls} border-0`}>{badge.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-slate-50 font-semibold text-xs">
                <TableCell colSpan={3} className="text-slate-600">Total</TableCell>
                <TableCell className="text-right text-slate-800">{formatBRL(totalGeral)}</TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </>
          )}
        </TableBody>
      </Table>

      {selected && (
        <DetalheDespesa
          open={selected !== null}
          onOpenChange={(v) => { if (!v) setSelected(null); }}
          despesa={selected}
          isEmpresaAdmin={isEmpresaAdmin}
        />
      )}
    </>
  );
}
