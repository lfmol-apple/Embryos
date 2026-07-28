"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBRL, formatDate } from "@/lib/format";
import { DetalheFaturamento } from "./detalhe-faturamento";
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

function rowBg(status: string, vencimento: Date): string {
  if (status === "PAGO") return "";
  const hoje  = new Date();
  const venc  = new Date(vencimento);
  if (venc < hoje) return "bg-red-50";
  const diff  = (venc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24);
  if (diff <= 7) return "bg-amber-50/50";
  return "";
}

type Props = {
  faturamentos: FaturamentoComCliente[];
  clientes: Cliente[];
  isEmpresaAdmin: boolean;
};

export function TabelaFaturamento({ faturamentos, clientes, isEmpresaAdmin }: Props) {
  const [selected, setSelected] = useState<FaturamentoComCliente | null>(null);
  const hoje = new Date();

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="text-xs">
            <TableHead className="w-24 whitespace-nowrap">Data</TableHead>
            <TableHead>Cliente / Fazenda</TableHead>
            <TableHead className="w-24">Produto</TableHead>
            <TableHead className="text-right w-12">Qtd</TableHead>
            <TableHead className="text-right w-28 whitespace-nowrap">Total</TableHead>
            <TableHead className="w-28 whitespace-nowrap">Vencimento</TableHead>
            <TableHead className="w-24">Status</TableHead>
            <TableHead className="w-8" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {faturamentos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-slate-400 py-8">
                Nenhum registro encontrado
              </TableCell>
            </TableRow>
          ) : (
            faturamentos.map((f) => {
              const s      = computeStatus(f.status, f.vencimento);
              const badge  = STATUS_MAP[s];
              const bg     = rowBg(f.status, f.vencimento);
              return (
                <TableRow
                  key={f.id}
                  className={`${bg} cursor-pointer hover:bg-slate-50 text-xs`}
                  onClick={() => setSelected(f)}
                >
                  <TableCell className="whitespace-nowrap">{formatDate(f.data)}</TableCell>
                  <TableCell>
                    <span className="font-medium">{f.cliente.nome}</span>
                    {f.fazenda && <span className="block text-slate-400">{f.fazenda}</span>}
                  </TableCell>
                  <TableCell>{f.produto}</TableCell>
                  <TableCell className="text-right">{f.numUnidades}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">{formatBRL(f.numUnidades * f.valorUnitario)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {s === "VENCIDO" ? (
                      <span className="text-red-600">
                        {formatDate(f.vencimento)}{" "}
                        ({Math.floor((hoje.getTime() - new Date(f.vencimento).getTime()) / 86400000)} d)
                      </span>
                    ) : (
                      formatDate(f.vencimento)
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={`${badge.cls} border-0`}>{badge.label}</Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-slate-400 hover:text-slate-700"
                      title="Ver detalhes"
                      onClick={() => setSelected(f)}
                    >
                      <Eye size={14} />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {selected && (
        <DetalheFaturamento
          open={selected !== null}
          onOpenChange={(v) => { if (!v) setSelected(null); }}
          faturamento={selected}
          clientes={clientes}
          isEmpresaAdmin={isEmpresaAdmin}
        />
      )}
    </>
  );
}
