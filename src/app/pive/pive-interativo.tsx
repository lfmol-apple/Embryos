"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatDate, formatPercent } from "@/lib/format";
import { BtnExcluirPive } from "./btn-excluir-pive";
import { EditarSessaoForm } from "./editar-sessao-form";
import { FileText, X } from "lucide-react";

export type SessaoUI = {
  id: number;
  dataOpu: string;
  doadoraId: number;
  doadoraNome: string;
  doadoraRaca: string;
  touroId: number;
  touroNome: string;
  touroRaca: string;
  clienteId: number;
  clienteNome: string;
  oocitosTotal: number;
  oocitosviaveis: number;
  oocitosCiv: number;
  clivados: number;
  previa: number;
  embProduzidos: number;
  embEnviadosCampo: number;
  te: number;
  vt: number;
  dt: number;
  partida: string | null;
};

type EstoqueItem = {
  id: number;
  touroId: number;
  clienteId: number | null;
  tipoSemen: string;
  partida: string | null;
  tipoPartida: string | null;
  numPalhetas: number;
  botijao: string;
  caneco: string;
  rack: string;
  observacoes: string | null;
  cliente: { nome: string } | null;
};

type DoadoraItem = { id: number; nome: string; raca: string; rgd: string | null; clienteId: number | null };
type TouroItem   = { id: number; nome: string; raca: string; rgd: string | null; clienteId: number | null; tipoSemen: string };
type ClienteItem = { id: number; nome: string };

type Dim = "destino" | "touro" | "cliente" | "doadora";

interface Props {
  sessoes: SessaoUI[];
  doadoras: DoadoraItem[];
  touros: TouroItem[];
  clientes: ClienteItem[];
  estoques: EstoqueItem[];
  isEmpresaAdmin: boolean;
}

function aprovClass(ratio: number) {
  if (ratio >= 0.7) return "text-emerald-600 font-semibold";
  if (ratio >= 0.4) return "text-amber-600 font-semibold";
  return "text-red-600 font-semibold";
}

const DIM_LABELS: Record<Dim, string> = {
  destino:  "Destino (TE/VT/DT)",
  touro:    "Touro",
  cliente:  "Cliente",
  doadora:  "Doadora",
};

export function PiveInterativo({ sessoes, doadoras, touros, clientes, estoques, isEmpresaAdmin }: Props) {
  const [dim,        setDim]        = useState<Dim>("destino");
  const [filtroAtivo, setFiltroAtivo] = useState<string | null>(null);

  const dadosGrafico = useMemo(() => {
    if (dim === "destino") {
      return [
        { nome: "TE · Fresco",    valor: sessoes.reduce((a, s) => a + s.te, 0) },
        { nome: "VT · Vitrif.",   valor: sessoes.reduce((a, s) => a + s.vt, 0) },
        { nome: "DT · Congelado", valor: sessoes.reduce((a, s) => a + s.dt, 0) },
      ].filter((d) => d.valor > 0);
    }
    const map = new Map<string, number>();
    for (const s of sessoes) {
      const k = dim === "touro" ? s.touroNome : dim === "cliente" ? s.clienteNome : s.doadoraNome;
      map.set(k, (map.get(k) ?? 0) + s.te + s.vt + s.dt);
    }
    return [...map.entries()]
      .map(([nome, valor]) => ({ nome, valor }))
      .sort((a, b) => b.valor - a.valor);
  }, [sessoes, dim]);

  const sessoesFiltradas = useMemo(() => {
    if (!filtroAtivo) return sessoes;
    return sessoes.filter((s) => {
      if (dim === "destino") {
        if (filtroAtivo === "TE · Fresco")    return s.te > 0;
        if (filtroAtivo === "VT · Vitrif.")   return s.vt > 0;
        if (filtroAtivo === "DT · Congelado") return s.dt > 0;
      }
      if (dim === "touro")   return s.touroNome   === filtroAtivo;
      if (dim === "cliente") return s.clienteNome === filtroAtivo;
      if (dim === "doadora") return s.doadoraNome === filtroAtivo;
      return true;
    });
  }, [sessoes, dim, filtroAtivo]);

  const totalViaveis   = sessoesFiltradas.reduce((a, s) => a + s.oocitosviaveis, 0);
  const totalProd      = sessoesFiltradas.reduce((a, s) => a + s.embProduzidos, 0);
  const totalTE        = sessoesFiltradas.reduce((a, s) => a + s.te, 0);
  const totalVT        = sessoesFiltradas.reduce((a, s) => a + s.vt, 0);
  const totalDT        = sessoesFiltradas.reduce((a, s) => a + s.dt, 0);
  const totalFaturavel = totalTE + totalVT + totalDT;
  const taxaMedia      = totalProd > 0 ? totalFaturavel / totalProd : 0;

  const isHorizontal = dim !== "destino" && dadosGrafico.length > 3;
  const chartHeight  = isHorizontal ? Math.min(dadosGrafico.length * 36 + 20, 300) : 200;

  function handleBarClick(nome: string) {
    setFiltroAtivo((prev) => (prev === nome ? null : nome));
  }

  function handleDimChange(v: Dim) {
    setDim(v);
    setFiltroAtivo(null);
  }

  function toSessaoForm(s: SessaoUI) {
    return {
      id: s.id,
      dataOpu: s.dataOpu,
      doadoraId: s.doadoraId,
      touroId: s.touroId,
      clienteId: s.clienteId,
      oocitosTotal: s.oocitosTotal,
      oocitosviaveis: s.oocitosviaveis,
      oocitosCiv: s.oocitosCiv,
      clivados: s.clivados,
      previa: s.previa,
      embProduzidos: s.embProduzidos,
      embEnviadosCampo: s.embEnviadosCampo,
      te: s.te,
      vt: s.vt,
      dt: s.dt,
      partida: s.partida,
    };
  }

  return (
    <>
      {sessoes.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-sm">Distribuição Faturável</CardTitle>
              <div className="flex items-center gap-2">
                {filtroAtivo && (
                  <span className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-2.5 py-0.5">
                    {filtroAtivo}
                    <button
                      onClick={() => setFiltroAtivo(null)}
                      className="ml-0.5 hover:text-emerald-900"
                    >
                      <X size={11} />
                    </button>
                  </span>
                )}
                <select
                  value={dim}
                  onChange={(e) => handleDimChange(e.target.value as Dim)}
                  className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-green-600"
                >
                  {(Object.keys(DIM_LABELS) as Dim[]).map((k) => (
                    <option key={k} value={k}>{DIM_LABELS[k]}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] text-slate-400 mb-2">
              Clique em uma barra para filtrar a tabela · clique novamente para desfiltrar
            </p>
            <ResponsiveContainer width="100%" height={chartHeight}>
              {isHorizontal ? (
                <BarChart
                  data={dadosGrafico}
                  layout="vertical"
                  margin={{ left: 8, right: 24, top: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="nome"
                    width={130}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v: string) => v.length > 18 ? v.slice(0, 17) + "…" : v}
                  />
                  <Tooltip formatter={(v) => [v, "Faturáveis"]} />
                  <Bar
                    dataKey="valor"
                    radius={[0, 4, 4, 0]}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    onClick={(d: any) => handleBarClick(d.nome)}
                    cursor="pointer"
                  >
                    {dadosGrafico.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          filtroAtivo === entry.nome ? "#059669"
                          : filtroAtivo             ? "#cbd5e1"
                          :                           "#10b981"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <BarChart
                  data={dadosGrafico}
                  margin={{ left: 0, right: 12, top: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="nome" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip formatter={(v) => [v, "Faturáveis"]} />
                  <Bar
                    dataKey="valor"
                    radius={[4, 4, 0, 0]}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    onClick={(d: any) => handleBarClick(d.nome)}
                    cursor="pointer"
                  >
                    {dadosGrafico.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          filtroAtivo === entry.nome ? "#059669"
                          : filtroAtivo             ? "#cbd5e1"
                          :                           "#10b981"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="text-xs">
                <TableHead className="whitespace-nowrap w-24">Data OPU</TableHead>
                <TableHead>Doadora / Touro</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right w-16">Viáveis</TableHead>
                <TableHead className="text-right w-16">Prod.</TableHead>
                <TableHead className="text-right w-10">TE</TableHead>
                <TableHead className="text-right w-10">VT</TableHead>
                <TableHead className="text-right w-10">DT</TableHead>
                <TableHead className="text-right w-20">% Aprov.</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessoesFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-slate-400 py-8">
                    Nenhuma sessão registrada
                  </TableCell>
                </TableRow>
              ) : (
                sessoesFiltradas.map((s) => {
                  const faturavel = s.te + s.vt + s.dt;
                  const aprov = s.embProduzidos > 0 ? faturavel / s.embProduzidos : 0;
                  const dataStr = s.dataOpu.split("T")[0];
                  return (
                    <TableRow key={s.id} className="text-xs">
                      <TableCell className="whitespace-nowrap">
                        {formatDate(new Date(s.dataOpu))}
                      </TableCell>
                      <TableCell>
                        <span className="block font-medium leading-tight">{s.doadoraNome}</span>
                        <span className="block text-slate-400 leading-tight text-[11px]">{s.touroNome}</span>
                      </TableCell>
                      <TableCell className="max-w-32 truncate">{s.clienteNome}</TableCell>
                      <TableCell className="text-right">{s.oocitosviaveis}</TableCell>
                      <TableCell className="text-right">{s.embProduzidos}</TableCell>
                      <TableCell className="text-right">{s.te}</TableCell>
                      <TableCell className="text-right">{s.vt}</TableCell>
                      <TableCell className="text-right">{s.dt}</TableCell>
                      <TableCell className={`text-right ${aprovClass(aprov)}`}>
                        {formatPercent(aprov)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-0.5">
                          <Link
                            href={`/pive/fechamento?data=${dataStr}&clienteId=${s.clienteId}`}
                            title="Ver Fechamento"
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-green-700"
                            >
                              <FileText size={14} />
                            </Button>
                          </Link>
                          <EditarSessaoForm
                            sessao={toSessaoForm(s)}
                            doadoras={doadoras}
                            touros={touros}
                            clientes={clientes}
                            estoques={estoques}
                            isEmpresaAdmin={isEmpresaAdmin}
                          />
                          <BtnExcluirPive id={s.id} isEmpresaAdmin={isEmpresaAdmin} />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
            {sessoesFiltradas.length > 0 && (
              <TableFooter>
                <TableRow className="bg-slate-50 font-bold border-t-2 text-xs">
                  <TableCell colSpan={3} className="text-slate-600">
                    Totais{filtroAtivo ? ` · ${filtroAtivo}` : ""}
                    {" "}({sessoesFiltradas.length} sessão{sessoesFiltradas.length !== 1 ? "ões" : ""})
                  </TableCell>
                  <TableCell className="text-right">{totalViaveis}</TableCell>
                  <TableCell className="text-right">{totalProd}</TableCell>
                  <TableCell className="text-right">{totalTE}</TableCell>
                  <TableCell className="text-right">{totalVT}</TableCell>
                  <TableCell className="text-right">{totalDT}</TableCell>
                  <TableCell className={`text-right ${aprovClass(taxaMedia)}`}>
                    {formatPercent(taxaMedia)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
