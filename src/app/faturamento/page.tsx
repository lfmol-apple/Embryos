import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatBRL } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaturamentoForm } from "./faturamento-form";
import { FiltrosFaturamento } from "./filtros-faturamento";
import { TabelaFaturamento } from "./tabela-faturamento";
import { GraficoFaturamento } from "./grafico-faturamento";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma";

type SearchParams = Promise<{
  clienteId?: string;
  produto?: string;
  status?: string;
  de?: string;
  ate?: string;
  q?: string;
}>;

export default async function FaturamentoPage({ searchParams }: { searchParams: SearchParams }) {
  const [db, session] = await Promise.all([getDb(), getSession()]);
  const isEmpresaAdmin = session.isEmpresaAdmin ?? true;
  const params = await searchParams;

  const hoje      = new Date();
  const hoje0     = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const em30      = new Date(hoje0);
  em30.setDate(em30.getDate() + 30);

  const where: Prisma.FaturamentoWhereInput = {};

  if (params.clienteId) where.clienteId = parseInt(params.clienteId);
  if (params.produto) {
    if (params.produto === "OUTRO") {
      where.produto = { notIn: ["FRESCO", "VT", "DT"] };
    } else {
      where.produto = params.produto;
    }
  }

  if (params.status === "VENCIDO") {
    where.status    = { not: "PAGO" };
    where.vencimento = { lt: hoje0 };
  } else if (params.status === "A_VENCER") {
    where.status    = { not: "PAGO" };
    where.vencimento = { gte: hoje0 };
  } else if (params.status === "PAGO") {
    where.status = "PAGO";
  }

  if (params.de || params.ate) {
    const dataFilter: Prisma.DateTimeFilter<"Faturamento"> = {};
    if (params.de)  dataFilter.gte = new Date(params.de);
    if (params.ate) dataFilter.lte = new Date(params.ate);
    where.data = dataFilter;
  }

  // SQLite does not support mode: "insensitive". Normalize input to lowercase
  // so that queries match lowercase-stored values where possible.
  if (params.q) {
    const q = params.q.toLowerCase();
    where.OR = [
      { fazenda: { contains: q } },
    ];
  }

  const [faturamentos, clientes, todosParaKpi] = await Promise.all([
    db.faturamento.findMany({ where, orderBy: { data: "desc" }, include: { cliente: true } }),
    db.cliente.findMany({ orderBy: { nome: "asc" } }),
    db.faturamento.findMany({ orderBy: { data: "desc" }, include: { cliente: true } }),
  ]);

  const total    = todosParaKpi.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);
  const recebido = todosParaKpi.filter((f) => f.status === "PAGO").reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);
  const aVencer  = todosParaKpi.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) >= hoje0).reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);
  const vencido  = todosParaKpi.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) < hoje0).reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);

  // Contagens por status para os chips
  const countLancados = todosParaKpi.length;
  const countAVencer  = todosParaKpi.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) >= hoje0).length;
  const countVencidos = todosParaKpi.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) < hoje0).length;
  const countPagos    = todosParaKpi.filter((f) => f.status === "PAGO").length;
  const vence30  = todosParaKpi
    .filter((f) => f.status !== "PAGO" && new Date(f.vencimento) >= hoje0 && new Date(f.vencimento) <= em30)
    .reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);

  const vencidosLista = todosParaKpi.filter((f) => f.status !== "PAGO" && new Date(f.vencimento) < hoje0);
  const totalVencido  = vencidosLista.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);

  const rankingMap: Record<string, { nome: string; valor: number; embrioes: number }> = {};
  for (const f of todosParaKpi) {
    if (!rankingMap[f.clienteId]) rankingMap[f.clienteId] = { nome: f.cliente.nome, valor: 0, embrioes: 0 };
    rankingMap[f.clienteId].valor    += f.numUnidades * f.valorUnitario;
    rankingMap[f.clienteId].embrioes += f.numUnidades;
  }
  const ranking = Object.values(rankingMap).sort((a, b) => b.valor - a.valor);
  const totalGeral = ranking.reduce((s, r) => s + r.valor, 0);

  // Últimos 6 meses para o gráfico
  const dadosGrafico: { mes: string; recebido: number; aReceber: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const mesInicio = new Date(d.getFullYear(), d.getMonth(), 1);
    const mesFim    = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const label = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    const doMes = todosParaKpi.filter((f) => {
      const fd = new Date(f.data);
      return fd >= mesInicio && fd < mesFim;
    });
    dadosGrafico.push({
      mes: label,
      recebido: doMes.filter((f) => f.status === "PAGO").reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0),
      aReceber: doMes.filter((f) => f.status !== "PAGO").reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0),
    });
  }

  const kpis = [
    { label: "Total Faturado",    value: formatBRL(total),   cor: "text-slate-800"    },
    { label: "Recebido",          value: formatBRL(recebido), cor: "text-emerald-600" },
    { label: "A Vencer",          value: formatBRL(aVencer),  cor: "text-sky-600"     },
    { label: "Vencido",           value: formatBRL(vencido),  cor: "text-red-600"     },
    { label: "Vence em 30 dias",  value: formatBRL(vence30),  cor: "text-amber-600"   },
  ];

  // Resumo por modalidade dos faturamentos filtrados
  const modalidades = ["FRESCO", "VT", "DT", "OUTRO"] as const;
  const resumoModalidade = modalidades.map((m) => {
    const rows = faturamentos.filter((f) => m === "OUTRO" ? !["FRESCO", "VT", "DT"].includes(f.produto) : f.produto === m);
    return { label: m, qtd: rows.reduce((s, f) => s + f.numUnidades, 0), valor: rows.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0) };
  }).filter((r) => r.qtd > 0);

  const filtroDefaults = {
    clienteId: params.clienteId ?? "",
    produto:   params.produto   ?? "",
    status:    params.status    ?? "",
    de:        params.de        ?? "",
    ate:       params.ate       ?? "",
    q:         params.q         ?? "",
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Faturamento</h2>
          <p className="text-slate-500 text-sm">Controle de receitas e contas a receber</p>
        </div>
        <FaturamentoForm clientes={clientes} />
      </div>

      {vencidosLista.length > 0 && (
        <Link href="/faturamento?status=VENCIDO">
          <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between hover:bg-red-100 transition-colors cursor-pointer">
            <span>
              <strong>{vencidosLista.length} lançamento{vencidosLista.length > 1 ? "s" : ""} vencido{vencidosLista.length > 1 ? "s" : ""}</strong>
              {" "}— total de {formatBRL(totalVencido)} em aberto
            </span>
            <span className="text-xs font-medium underline underline-offset-2">Ver vencidos →</span>
          </div>
        </Link>
      )}

      {/* Chips de status clicáveis */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { label: "Lançados",  count: countLancados, valor: total,    statusParam: "",        cor: "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200",                             corAtivo: "bg-slate-800 text-white border-slate-800" },
          { label: "A Vencer",  count: countAVencer,  valor: aVencer,  statusParam: "A_VENCER", cor: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100",                                     corAtivo: "bg-sky-600 text-white border-sky-600" },
          { label: "Vencidos",  count: countVencidos, valor: vencido,  statusParam: "VENCIDO",  cor: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",                                     corAtivo: "bg-red-600 text-white border-red-600" },
          { label: "Pagos",     count: countPagos,    valor: recebido, statusParam: "PAGO",     cor: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",                     corAtivo: "bg-emerald-600 text-white border-emerald-600" },
        ].map((chip) => {
          const isAtivo = (params.status ?? "") === chip.statusParam;
          const href = chip.statusParam ? `/faturamento?status=${chip.statusParam}` : "/faturamento";
          return (
            <Link key={chip.label} href={href}>
              <div className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${isAtivo ? chip.corAtivo : chip.cor}`}>
                <span>{chip.label}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${isAtivo ? "bg-white/20" : "bg-white border border-current/20"}`}>{chip.count}</span>
                <span className="text-xs opacity-80">{formatBRL(chip.valor)}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">{k.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-xl font-bold ${k.cor}`}>{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Ranking de Clientes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Embriões</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right w-12">%</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ranking.map((r, i) => {
                  const pct = totalGeral > 0 ? Math.round((r.valor / totalGeral) * 100) : 0;
                  return (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.nome}</TableCell>
                      <TableCell className="text-right">{r.embrioes}</TableCell>
                      <TableCell className="text-right">
                        <span>{formatBRL(r.valor)}</span>
                        <div className="mt-1 h-1.5 rounded bg-slate-100 overflow-hidden">
                          <div
                            className="h-1.5 rounded bg-green-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-xs text-slate-500">{pct}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="pt-4 pb-2">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">Receita mensal — últimos 6 meses</p>
            <GraficoFaturamento dados={dadosGrafico} />
          </CardContent>
          <CardContent className="pt-2">
            <FiltrosFaturamento clientes={clientes} defaults={filtroDefaults} />
          </CardContent>

          {resumoModalidade.length > 0 && (
            <CardContent className="pt-0 pb-2">
              <div className="flex flex-wrap gap-2">
                {resumoModalidade.map((r) => (
                  <div key={r.label} className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-100 px-3 py-2 text-xs">
                    <span className={`font-bold text-sm ${r.label === "FRESCO" ? "text-emerald-700" : r.label === "VT" ? "text-cyan-700" : r.label === "DT" ? "text-orange-700" : "text-slate-600"}`}>{r.qtd}</span>
                    <span className="text-slate-500">{r.label === "FRESCO" ? "Frescos (TE)" : r.label === "VT" ? "Vitrificados" : r.label === "DT" ? "Direto (DT)" : "Outros"}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 font-medium">{formatBRL(r.valor)}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs">
                  <span className="font-bold text-sm text-white">{resumoModalidade.reduce((s, r) => s + r.qtd, 0)}</span>
                  <span className="text-slate-300">embriões</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-white font-medium">{formatBRL(resumoModalidade.reduce((s, r) => s + r.valor, 0))}</span>
                </div>
              </div>
            </CardContent>
          )}

          <CardContent className="p-0">
            <TabelaFaturamento faturamentos={faturamentos} clientes={clientes} isEmpresaAdmin={isEmpresaAdmin} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
