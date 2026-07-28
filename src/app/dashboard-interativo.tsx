"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, FlaskConical, DollarSign, AlertCircle, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type SessaoRaw = {
  id: number;
  dataOpu: string;
  clienteId: number;
  doadoraId: number;
  doadoraRaca: string;
  touroId: number;
  touroRaca: string;
  oocitosTotal: number;
  oocitosviaveis: number;
  oocitosCiv: number;
  clivados: number;
  embProduzidos: number;
  te: number;
  vt: number;
  dt: number;
};

type FaturamentoRaw = {
  id: number;
  data: string;
  clienteId: number;
  produto: string;
  numUnidades: number;
  valorUnitario: number;
  status: string;
  vencimento: string;
};

type DespesaRaw = {
  id: number;
  data: string;
  centroCusto: string;
  numUnidades: number;
  valorUnitario: number;
  status: string;
  vencimento: string | null;
};

type ClienteInfo = { id: number; nome: string };

type Props = {
  sessoes: SessaoRaw[];
  faturamentos: FaturamentoRaw[];
  despesas: DespesaRaw[];
  clientes: ClienteInfo[];
  meses: string[];
};

const CORES_PIE = ["#10b981", "#3b82f6", "#f59e0b", "#6366f1", "#ef4444", "#06b6d4", "#ec4899"];

const fmtBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const fmtMes = (m: string) => {
  const [ano, mes] = m.split("-").map(Number);
  return format(new Date(ano, mes - 1, 1), "MMM/yy", { locale: ptBR });
};

const fmt1 = (v: number) => v.toFixed(1);

type TipEntry = { dataKey?: string | number; name?: string; value?: number; color?: string };
type TipProps = { active?: boolean; payload?: TipEntry[]; label?: string };

function TooltipBRL({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold mb-1.5 text-slate-700">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {fmtBRL(p.value ?? 0)}
        </p>
      ))}
    </div>
  );
}

type RacaRow = {
  raca: string;
  sessoes: number;
  viaveis: number;
  civ: number;
  prod: number;
  fat: number;
};

function TabelaRaca({ titulo, rows }: { titulo: string; rows: RacaRow[] }) {
  if (rows.length === 0) return null;
  return (
    <Card className="mb-5">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left px-4 py-2 text-slate-500 font-medium">Raça</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Sessões</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Viáveis</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">CIV</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Produzidos</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Faturáveis</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Taxa</th>
              <th className="text-right px-3 py-2 text-slate-500 font-medium">Prod./Doadora</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const taxa = r.prod > 0 ? (r.fat / r.prod) * 100 : 0;
              const prodPorDoad = r.sessoes > 0 ? r.prod / r.sessoes : 0;
              return (
                <tr key={r.raca} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-2 font-semibold text-slate-700">{r.raca}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{r.sessoes}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{r.viaveis}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{r.civ}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{r.prod}</td>
                  <td className="px-3 py-2 text-right text-slate-600">{r.fat}</td>
                  <td className="px-3 py-2 text-right font-medium text-slate-700">{fmt1(taxa)}%</td>
                  <td className="px-3 py-2 text-right text-slate-500">{fmt1(prodPorDoad)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function DashboardInterativo({ sessoes, faturamentos, despesas, clientes, meses }: Props) {
  const [periodoInicio, setPeriodoInicio] = useState(meses[0] ?? "");
  const [periodoFim, setPeriodoFim] = useState(meses[meses.length - 1] ?? "");
  const [clientesSel, setClientesSel] = useState<Set<number>>(new Set());
  const [mesSel, setMesSel] = useState<string | null>(null);
  const [showFaturaveisDetail, setShowFaturaveisDetail] = useState(false);

  const hasFilters =
    clientesSel.size > 0 ||
    mesSel !== null ||
    periodoInicio !== meses[0] ||
    periodoFim !== meses[meses.length - 1];

  const filterCount = [
    clientesSel.size > 0,
    mesSel !== null,
    periodoInicio !== meses[0] || periodoFim !== meses[meses.length - 1],
  ].filter(Boolean).length;

  function limpar() {
    setClientesSel(new Set());
    setMesSel(null);
    setPeriodoInicio(meses[0] ?? "");
    setPeriodoFim(meses[meses.length - 1] ?? "");
  }

  function toggleCliente(id: number) {
    setClientesSel((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setMesSel(null);
  }

  function toggleMes(mes: string) {
    setMesSel((prev) => (prev === mes ? null : mes));
  }

  const { sessFilt, fatFilt, despFilt } = useMemo(() => {
    const inRange = (d: string) => d.substring(0, 7) >= periodoInicio && d.substring(0, 7) <= periodoFim;
    const inMes   = (d: string) => !mesSel || d.substring(0, 7) === mesSel;
    const inCli   = (id: number) => clientesSel.size === 0 || clientesSel.has(id);
    return {
      sessFilt:  sessoes.filter((s) => inRange(s.dataOpu) && inMes(s.dataOpu) && inCli(s.clienteId)),
      fatFilt:   faturamentos.filter((f) => inRange(f.data) && inMes(f.data) && inCli(f.clienteId)),
      despFilt:  despesas.filter((d) => inRange(d.data) && inMes(d.data)),
    };
  }, [sessoes, faturamentos, despesas, periodoInicio, periodoFim, mesSel, clientesSel]);

  const kpis = useMemo(() => {
    const hoje           = new Date();
    const doadorasUnicas = new Set(sessFilt.map((s) => s.doadoraId)).size;
    const totalTotal     = sessFilt.reduce((s, x) => s + x.oocitosTotal, 0);
    const totalViaveis   = sessFilt.reduce((s, x) => s + x.oocitosviaveis, 0);
    const totalCiv       = sessFilt.reduce((s, x) => s + x.oocitosCiv, 0);
    const totalClivados  = sessFilt.reduce((s, x) => s + x.clivados, 0);
    const totalProd      = sessFilt.reduce((s, x) => s + x.embProduzidos, 0);
    const totalTE        = sessFilt.reduce((s, x) => s + x.te, 0);
    const totalVT        = sessFilt.reduce((s, x) => s + x.vt, 0);
    const totalDT        = sessFilt.reduce((s, x) => s + x.dt, 0);
    const totalFat       = totalTE + totalVT + totalDT;
    const percAprov      = totalProd > 0 ? (totalFat / totalProd) * 100 : 0;
    const taxaClivagem   = totalCiv > 0 ? (totalClivados / totalCiv) * 100 : 0;

    const totalaisPorDoad  = doadorasUnicas > 0 ? totalTotal / doadorasUnicas : 0;
    const viaveisPorDoad   = doadorasUnicas > 0 ? totalViaveis / doadorasUnicas : 0;
    const produzidosPorDoad = doadorasUnicas > 0 ? totalProd / doadorasUnicas : 0;

    const receita    = fatFilt.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
    const despTotal  = despFilt.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
    const resultado  = receita - despTotal;
    const aReceber   = fatFilt.filter((f) => f.status !== "PAGO").reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
    const vencItems  = fatFilt.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) < hoje);
    const vencFat    = vencItems.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
    const aPagarItems = despFilt.filter((d) => d.status !== "PAGO");
    const aPagar     = aPagarItems.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);

    return {
      numSessoes: sessFilt.length,
      doadorasUnicas,
      totalTotal,
      totalViaveis,
      totalCiv,
      totalClivados,
      totalProd,
      totalTE,
      totalVT,
      totalDT,
      totalFat,
      percAprov,
      taxaClivagem,
      totalaisPorDoad,
      viaveisPorDoad,
      produzidosPorDoad,
      receita,
      despTotal,
      resultado,
      aReceber,
      vencFat,
      vencCount: vencItems.length,
      aPagar,
      aPagarCount: aPagarItems.length,
    };
  }, [sessFilt, fatFilt, despFilt]);

  // Agrupamento por raça de doadora
  const racasDoadoras = useMemo<RacaRow[]>(() => {
    const map = new Map<string, RacaRow>();
    for (const s of sessFilt) {
      const r = s.doadoraRaca || "—";
      if (!map.has(r)) map.set(r, { raca: r, sessoes: 0, viaveis: 0, civ: 0, prod: 0, fat: 0 });
      const e = map.get(r)!;
      e.sessoes++;
      e.viaveis += s.oocitosviaveis;
      e.civ     += s.oocitosCiv;
      e.prod    += s.embProduzidos;
      e.fat     += s.te + s.vt + s.dt;
    }
    return [...map.values()].sort((a, b) => b.prod - a.prod);
  }, [sessFilt]);

  // Agrupamento por raça de touro
  const racasTouros = useMemo<RacaRow[]>(() => {
    const map = new Map<string, RacaRow>();
    for (const s of sessFilt) {
      const r = s.touroRaca || "—";
      if (!map.has(r)) map.set(r, { raca: r, sessoes: 0, viaveis: 0, civ: 0, prod: 0, fat: 0 });
      const e = map.get(r)!;
      e.sessoes++;
      e.viaveis += s.oocitosviaveis;
      e.civ     += s.oocitosCiv;
      e.prod    += s.embProduzidos;
      e.fat     += s.te + s.vt + s.dt;
    }
    return [...map.values()].sort((a, b) => b.prod - a.prod);
  }, [sessFilt]);

  const mesesRange = useMemo(
    () => meses.filter((m) => m >= periodoInicio && m <= periodoFim),
    [meses, periodoInicio, periodoFim]
  );

  const dadosMes = useMemo(
    () =>
      mesesRange.map((mes) => {
        const inCli = (id: number) => clientesSel.size === 0 || clientesSel.has(id);
        const fatM  = faturamentos.filter((f) => f.data.startsWith(mes) && inCli(f.clienteId));
        const despM = despesas.filter((d) => d.data.startsWith(mes));
        const sessM = sessoes.filter((s) => s.dataOpu.startsWith(mes) && inCli(s.clienteId));
        const rec   = fatM.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
        const dep   = despM.reduce((s, x) => s + x.numUnidades * x.valorUnitario, 0);
        const prod  = sessM.reduce((s, x) => s + x.embProduzidos, 0);
        return { mes, label: fmtMes(mes), receita: rec, despesa: dep, resultado: rec - dep, produzidos: prod };
      }),
    [mesesRange, faturamentos, despesas, sessoes, clientesSel]
  );

  const dadosPizza = useMemo(() => {
    const map = new Map<number, number>();
    for (const f of fatFilt) {
      map.set(f.clienteId, (map.get(f.clienteId) ?? 0) + f.numUnidades * f.valorUnitario);
    }
    const total = [...map.values()].reduce((s, v) => s + v, 0);
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([id, valor]) => ({
        id,
        name: clientes.find((c) => c.id === id)?.nome ?? `#${id}`,
        value: valor,
        pct: total > 0 ? (valor / total) * 100 : 0,
      }));
  }, [fatFilt, clientes]);

  const tituloDinamico =
    mesSel
      ? fmtMes(mesSel)
      : clientesSel.size === 1
      ? (clientes.find((c) => clientesSel.has(c.id))?.nome ?? "Dashboard")
      : "Controle Gerencial";

  return (
    <div>
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden mb-4 h-36">
        <img src="/hero-lab.jpg" alt="Laboratório PIVE" className="w-full h-full object-cover" />
        <div
          className="absolute inset-0 flex flex-col justify-end p-5"
          style={{ background: "linear-gradient(to right, rgba(10,31,10,0.92) 0%, rgba(10,31,10,0.5) 70%, transparent 100%)" }}
        >
          <p className="text-green-300 text-xs font-semibold uppercase tracking-widest mb-0.5">Dashboard Interativo</p>
          <h2 className="text-white text-xl font-bold capitalize">{tituloDinamico}</h2>
          <p className="text-slate-300 text-xs mt-0.5">Produção In Vitro de Embriões Bovinos</p>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 mb-3 flex flex-wrap items-center gap-3 shadow-sm">
        <SlidersHorizontal size={13} className="text-slate-400 shrink-0" />
        <span className="text-xs font-medium text-slate-500">Período:</span>
        <div className="flex items-center gap-2">
          <select value={periodoInicio} onChange={(e) => { setPeriodoInicio(e.target.value); setMesSel(null); }}
            className="text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-green-500 capitalize">
            {meses.filter((m) => m <= periodoFim).map((m) => <option key={m} value={m}>{fmtMes(m)}</option>)}
          </select>
          <span className="text-xs text-slate-400">→</span>
          <select value={periodoFim} onChange={(e) => { setPeriodoFim(e.target.value); setMesSel(null); }}
            className="text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-green-500 capitalize">
            {meses.filter((m) => m >= periodoInicio).map((m) => <option key={m} value={m}>{fmtMes(m)}</option>)}
          </select>
        </div>
        {mesSel && (
          <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
            {fmtMes(mesSel)}
            <button onClick={() => setMesSel(null)} className="ml-0.5 hover:text-green-900"><X size={10} /></button>
          </span>
        )}
        {clientesSel.size > 0 && (
          <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
            {clientesSel.size} cliente{clientesSel.size > 1 ? "s" : ""}
            <button onClick={() => setClientesSel(new Set())} className="ml-0.5 hover:text-blue-900"><X size={10} /></button>
          </span>
        )}
        {hasFilters && (
          <button onClick={limpar}
            className="ml-auto flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-md px-2.5 py-1.5 hover:bg-red-50 transition-colors">
            <X size={11} /> Limpar
            {filterCount > 0 && (
              <span className="bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">{filterCount}</span>
            )}
          </button>
        )}
      </div>

      {/* Slicer de clientes */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <button onClick={() => { setClientesSel(new Set()); setMesSel(null); }}
          className={`text-xs px-3 py-1 rounded-full border transition-all duration-150 font-medium ${clientesSel.size === 0 ? "bg-slate-800 text-white border-slate-800 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"}`}>
          Todos
        </button>
        {clientes.map((c) => (
          <button key={c.id} onClick={() => toggleCliente(c.id)}
            className={`text-xs px-3 py-1 rounded-full border transition-all duration-150 font-medium flex items-center gap-1 ${clientesSel.has(c.id) ? "bg-green-600 text-white border-green-600 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:border-green-400 hover:text-green-700"}`}>
            {c.nome}
            {clientesSel.has(c.id) && <X size={9} />}
          </button>
        ))}
      </div>

      {/* ── PRODUÇÃO ── */}
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5">
        <FlaskConical size={12} /> Produção
      </p>

      {/* Linha 1: volume */}
      <div className="grid grid-cols-2 gap-3 mb-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Nº Sessões",       value: kpis.numSessoes,     unit: "trabalhos",  cor: "text-slate-700",   bg: "bg-slate-50",       clickable: false },
          { label: "Doadoras Aspiradas", value: kpis.doadorasUnicas, unit: "doadoras",  cor: "text-indigo-700",  bg: "bg-indigo-50/40",   clickable: false },
          { label: "Oóc. Totais",      value: kpis.totalTotal,     unit: "oócitos",    cor: "text-slate-600",   bg: "bg-slate-50",       clickable: false },
          { label: "Oóc. Viáveis",     value: kpis.totalViaveis,   unit: "oócitos",    cor: "text-slate-700",   bg: "bg-slate-50",       clickable: false },
          { label: "CIV",              value: kpis.totalCiv,       unit: "cultivados", cor: "text-blue-700",    bg: "bg-blue-50/50",     clickable: false },
          { label: "Faturáveis",       value: kpis.totalFat,       unit: `taxa ${kpis.percAprov.toFixed(1)}%`, cor: "text-emerald-700", bg: "bg-emerald-50/50", clickable: true },
        ].map((k) => (
          <Card
            key={k.label}
            className={`border-0 ${k.bg} ${k.clickable ? "cursor-pointer hover:ring-2 hover:ring-emerald-400 transition-all" : ""}`}
            onClick={k.clickable ? () => setShowFaturaveisDetail(true) : undefined}
          >
            <CardHeader className="pb-0 pt-3 px-4">
              <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                {k.label}
                {k.clickable && <span className="ml-1 text-emerald-400">↗</span>}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3 px-4">
              <p className={`text-3xl font-bold ${k.cor}`}>{k.value}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{k.unit}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Linha 2: produção + associações */}
      <div className="grid grid-cols-2 gap-3 mb-5 sm:grid-cols-4">
        <Card className="border-0 bg-green-50/50">
          <CardHeader className="pb-0 pt-3 px-4">
            <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Produzidos</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <p className="text-3xl font-bold text-green-700">{kpis.totalProd}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">embriões</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-slate-50/60">
          <CardHeader className="pb-0 pt-3 px-4">
            <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Oóc. Totais / Doadora</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <p className="text-3xl font-bold text-slate-700">{fmt1(kpis.totalaisPorDoad)}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">média</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-slate-50/60">
          <CardHeader className="pb-0 pt-3 px-4">
            <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Oóc. Viáveis / Doadora</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <p className="text-3xl font-bold text-slate-700">{fmt1(kpis.viaveisPorDoad)}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">média</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-green-50/30">
          <CardHeader className="pb-0 pt-3 px-4">
            <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Produzidos / Doadora</CardTitle>
          </CardHeader>
          <CardContent className="pb-3 px-4">
            <p className="text-3xl font-bold text-green-700">{fmt1(kpis.produzidosPorDoad)}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">média</p>
          </CardContent>
        </Card>
      </div>

      {/* ── FINANCEIRO ── */}
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5">
        <DollarSign size={12} /> Financeiro
      </p>
      <div className="grid grid-cols-2 gap-3 mb-5 md:grid-cols-4">
        {[
          { label: "Receita",   value: kpis.receita,   cor: "text-slate-800" },
          { label: "Despesas",  value: kpis.despTotal,  cor: "text-slate-800" },
          { label: "Resultado", value: kpis.resultado,  cor: kpis.resultado >= 0 ? "text-emerald-600" : "text-red-600" },
          { label: "A Receber", value: kpis.aReceber,   cor: "text-sky-600" },
        ].map((k) => (
          <Card key={k.label} className="border border-slate-100">
            <CardHeader className="pb-0 pt-3 px-4">
              <CardTitle className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{k.label}</CardTitle>
            </CardHeader>
            <CardContent className="pb-3 px-4">
              <p className={`text-lg font-bold ${k.cor}`}>{fmtBRL(k.value)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-4 mb-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-1">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Receita × Despesas</CardTitle>
              <span className="text-[10px] text-slate-400">clique na barra para filtrar</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={230}>
              <ComposedChart data={dadosMes} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip content={<TooltipBRL />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10, color: "#64748b" }} />
                <Bar dataKey="receita" name="Receita" maxBarSize={30} radius={[3, 3, 0, 0]}
                  onClick={(d) => { const mes = (d as unknown as Record<string, unknown>).mes as string | undefined; if (mes) toggleMes(mes); }} cursor="pointer">
                  {dadosMes.map((d) => <Cell key={d.mes} fill="#10b981" fillOpacity={mesSel && d.mes !== mesSel ? 0.2 : 1} />)}
                </Bar>
                <Bar dataKey="despesa" name="Despesas" maxBarSize={30} radius={[3, 3, 0, 0]}
                  onClick={(d) => { const mes = (d as unknown as Record<string, unknown>).mes as string | undefined; if (mes) toggleMes(mes); }} cursor="pointer">
                  {dadosMes.map((d) => <Cell key={d.mes} fill="#f87171" fillOpacity={mesSel && d.mes !== mesSel ? 0.2 : 1} />)}
                </Bar>
                <Line type="monotone" dataKey="resultado" name="Resultado" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3, fill: "#f59e0b" }} activeDot={{ r: 5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-1">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Receita por Cliente</CardTitle>
              <span className="text-[10px] text-slate-400">clique para filtrar</span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {dadosPizza.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-slate-400 text-sm">Sem faturamento no período</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie data={dadosPizza} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={44} outerRadius={76} paddingAngle={2}
                      onClick={(d) => { const id = (d as unknown as Record<string, unknown>).id as number | undefined; if (id !== undefined) toggleCliente(id); }} cursor="pointer">
                      {dadosPizza.map((entry, i) => (
                        <Cell key={entry.id} fill={CORES_PIE[i % CORES_PIE.length]}
                          fillOpacity={clientesSel.size > 0 && !clientesSel.has(entry.id) ? 0.2 : 1}
                          stroke={clientesSel.has(entry.id) ? "#fff" : "transparent"}
                          strokeWidth={clientesSel.has(entry.id) ? 2.5 : 0} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => fmtBRL(typeof v === "number" ? v : 0)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-full space-y-1 mt-1">
                  {dadosPizza.map((c, i) => (
                    <button key={c.id} onClick={() => toggleCliente(c.id)}
                      className={`w-full flex items-center gap-2 text-left text-xs rounded-md px-2 py-1 transition-all hover:bg-slate-50 ${clientesSel.size > 0 && !clientesSel.has(c.id) ? "opacity-30" : ""}`}>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: CORES_PIE[i % CORES_PIE.length] }} />
                      <span className="flex-1 truncate text-slate-700 font-medium">{c.name}</span>
                      <span className="text-slate-400 shrink-0">{fmtBRL(c.value)}</span>
                      <span className="text-slate-300 text-[10px] shrink-0">{c.pct.toFixed(0)}%</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Funil */}
      <Card className="mb-5 border-green-50 bg-green-50/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Funil de Conversão</CardTitle>
        </CardHeader>
        <CardContent>
          {[
            { label: "Oóc. Viáveis", valor: kpis.totalViaveis, cor: "bg-green-200" },
            { label: "CIV",          valor: kpis.totalCiv,     cor: "bg-green-400" },
            { label: "Clivados D3",  valor: kpis.totalClivados, cor: "bg-teal-500" },
            { label: "Produzidos",   valor: kpis.totalProd,    cor: "bg-green-600" },
            { label: "Faturáveis",   valor: kpis.totalFat,     cor: "bg-green-800" },
          ].map((e) => {
            const pct = kpis.totalViaveis > 0 ? (e.valor / kpis.totalViaveis) * 100 : 0;
            return (
              <div key={e.label} className="flex items-center gap-3 mb-3 last:mb-0">
                <span className="w-24 text-xs text-slate-500 text-right shrink-0">{e.label}</span>
                <div className="flex-1 bg-white rounded-full h-4 overflow-hidden shadow-inner">
                  <div className={`h-full rounded-full ${e.cor} transition-all duration-500`} style={{ width: `${Math.max(pct, 2)}%` }} />
                </div>
                <span className="w-28 text-xs text-slate-700 font-semibold shrink-0">
                  {e.valor} <span className="text-slate-400 font-normal">({pct.toFixed(1)}%)</span>
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* ── FATURÁVEIS POR MODALIDADE ── */}
      {kpis.totalFat > 0 && (
        <Card className="mb-5">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Faturáveis por Modalidade</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Fresco (TE)", value: kpis.totalTE, color: "#10b981" },
                    { name: "Vitrificado (VT)", value: kpis.totalVT, color: "#3b82f6" },
                    { name: "Direto (DT)", value: kpis.totalDT, color: "#f59e0b" },
                  ].filter((d) => d.value > 0)}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={2}
                >
                  {[
                    { name: "Fresco (TE)", value: kpis.totalTE, color: "#10b981" },
                    { name: "Vitrificado (VT)", value: kpis.totalVT, color: "#3b82f6" },
                    { name: "Direto (DT)", value: kpis.totalDT, color: "#f59e0b" },
                  ].filter((d) => d.value > 0).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v} emb.`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {[
                { label: "Fresco (TE)", value: kpis.totalTE, color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-700" },
                { label: "Vitrificado (VT)", value: kpis.totalVT, color: "#3b82f6", bg: "bg-blue-50", text: "text-blue-700" },
                { label: "Direto (DT)", value: kpis.totalDT, color: "#f59e0b", bg: "bg-amber-50", text: "text-amber-700" },
              ].map((m) => {
                const pct = kpis.totalFat > 0 ? (m.value / kpis.totalFat) * 100 : 0;
                return (
                  <div key={m.label} className={`flex items-center gap-3 rounded-lg ${m.bg} px-4 py-2`}>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: m.color }} />
                    <span className={`text-sm font-semibold ${m.text} w-8 shrink-0`}>{m.value}</span>
                    <span className="text-xs text-slate-600 flex-1">{m.label}</span>
                    <span className="text-xs text-slate-400 font-medium">{pct.toFixed(0)}%</span>
                    <div className="w-24 bg-white rounded-full h-2 overflow-hidden">
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: m.color }} />
                    </div>
                  </div>
                );
              })}
              <div className="text-xs text-slate-400 pl-4">Total: <strong className="text-slate-700">{kpis.totalFat} embriões faturáveis</strong></div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── POR RAÇA DE DOADORA ── */}
      {racasDoadoras.length > 0 && (
        <>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">Por Raça de Doadora</p>
          <TabelaRaca titulo="Desempenho por Raça de Doadora" rows={racasDoadoras} />
        </>
      )}

      {/* ── POR RAÇA DE TOURO ── */}
      {racasTouros.length > 0 && (
        <>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">Por Raça de Touro</p>
          <TabelaRaca titulo="Desempenho por Raça de Touro" rows={racasTouros} />
        </>
      )}

      {/* Alertas */}
      {(kpis.vencFat > 0 || kpis.aPagar > 0) && (
        <>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5">
            <AlertCircle size={12} /> Alertas
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {kpis.vencFat > 0 && (
              <Link href="/faturamento?status=VENCIDO">
                <Card className="border-red-200 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer">
                  <CardContent className="pt-4 pb-4">
                    <p className="text-[10px] font-bold text-red-400 uppercase tracking-wide mb-1">Recebimentos Vencidos</p>
                    <p className="text-xl font-bold text-red-600">{fmtBRL(kpis.vencFat)}</p>
                    <p className="text-xs text-red-400 mt-0.5">{kpis.vencCount} {kpis.vencCount === 1 ? "cobrança em atraso" : "cobranças em atraso"}</p>
                  </CardContent>
                </Card>
              </Link>
            )}
            {kpis.aPagar > 0 && (
              <Link href="/despesas?status=VENCIDO">
                <Card className="border-amber-200 bg-amber-50 hover:bg-amber-100 transition-colors cursor-pointer">
                  <CardContent className="pt-4 pb-4">
                    <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wide mb-1">Despesas a Pagar</p>
                    <p className="text-xl font-bold text-amber-700">{fmtBRL(kpis.aPagar)}</p>
                    <p className="text-xs text-amber-400 mt-0.5">{kpis.aPagarCount} {kpis.aPagarCount === 1 ? "pagamento pendente" : "pagamentos pendentes"}</p>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        </>
      )}

      {/* Dialog: detalhamento de Faturáveis */}
      <Dialog open={showFaturaveisDetail} onOpenChange={setShowFaturaveisDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800">
              Faturáveis por Modalidade
            </DialogTitle>
          </DialogHeader>

          {/* Total em destaque */}
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-6 py-4 text-center mb-4">
            <p className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Total Faturáveis</p>
            <p className="text-5xl font-bold text-emerald-700">{kpis.totalFat}</p>
            <p className="text-sm text-emerald-500 mt-1">embriões · taxa {kpis.percAprov.toFixed(1)}%</p>
          </div>

          {/* Breakdown por modalidade */}
          <div className="space-y-3">
            {[
              { label: "Frescos (TE)",      value: kpis.totalTE, color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
              { label: "Vitrificados (VT)", value: kpis.totalVT, color: "#3b82f6", bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200"    },
              { label: "Direto (DT)",       value: kpis.totalDT, color: "#f59e0b", bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200"   },
              { label: "Descartados",       value: Math.max(0, kpis.totalProd - kpis.totalFat), color: "#94a3b8", bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
            ].map((m) => {
              const pct = kpis.totalFat > 0 ? (m.value / kpis.totalFat) * 100 : 0;
              return (
                <div key={m.label} className={`flex items-center gap-4 rounded-xl border ${m.border} ${m.bg} px-5 py-3`}>
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: m.color }} />
                  <span className={`text-sm font-medium flex-1 ${m.text}`}>{m.label}</span>
                  <span className={`text-2xl font-bold ${m.text}`}>{m.value}</span>
                  <div className="w-24 flex flex-col items-end gap-1">
                    <span className="text-xs text-slate-400 font-medium">{pct.toFixed(1)}%</span>
                    <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-slate-100">
                      <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: m.color }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 text-center mt-2">
            Período: {periodoInicio} → {periodoFim}
            {clientesSel.size > 0 && ` · ${clientesSel.size} cliente${clientesSel.size > 1 ? "s" : ""} selecionado${clientesSel.size > 1 ? "s" : ""}`}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
