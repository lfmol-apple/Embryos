import { getDb } from "@/lib/db";
import { formatBRL } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FiltroDre } from "./filtro-dre";
import { GraficoDre } from "./grafico-dre";

interface MesData {
  mes: string;
  receita: number;
  despesa: number;
  resultado: number;
  embrioes: number;
  ticketMedio: number;
}

async function calcularMes(db: Awaited<ReturnType<typeof getDb>>, ano: number, mes: number): Promise<MesData> {
  const inicio = startOfMonth(new Date(ano, mes - 1, 1));
  const fim = endOfMonth(inicio);

  const [fats, desps, sessoes] = await Promise.all([
    db.faturamento.findMany({ where: { data: { gte: inicio, lte: fim } } }),
    db.despesa.findMany({ where: { data: { gte: inicio, lte: fim } } }),
    db.sessaoPive.findMany({ where: { dataOpu: { gte: inicio, lte: fim } } }),
  ]);

  const receita  = fats.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);
  const despesa  = desps.reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);
  const embrioes = sessoes.reduce((s, x) => s + x.te + x.vt + x.dt, 0);

  return {
    mes: format(inicio, "MMM/yyyy", { locale: ptBR }),
    receita,
    despesa,
    resultado: receita - despesa,
    embrioes,
    ticketMedio: embrioes > 0 ? receita / embrioes : 0,
  };
}

const CENTRO_LABELS: Record<string, string> = {
  RH: "RH",
  MEIOS: "Meios de Cultura",
  DESCARTAVEIS: "Descartáveis",
  ALUGUEL: "Aluguel",
  GASES: "Gases",
  OUTROS: "Outros",
};

interface SearchParams {
  meses?: string;
}

export default async function DrePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const db = await getDb();
  const params = await searchParams;
  const numMeses = parseInt(params.meses ?? "6", 10);
  const periodoValido = [6, 12, 24].includes(numMeses) ? numMeses : 6;

  const now = new Date();

  const meses = await Promise.all(
    Array.from({ length: periodoValido }, (_, i) => {
      const d = subMonths(now, periodoValido - 1 - i);
      return calcularMes(db, d.getFullYear(), d.getMonth() + 1);
    })
  );

  const atual = meses[meses.length - 1];
  const anterior = meses.length >= 2 ? meses[meses.length - 2] : null;

  const acumulado = meses.reduce(
    (acc, m) => ({
      receita:   acc.receita   + m.receita,
      despesa:   acc.despesa   + m.despesa,
      resultado: acc.resultado + m.resultado,
      embrioes:  acc.embrioes  + m.embrioes,
    }),
    { receita: 0, despesa: 0, resultado: 0, embrioes: 0 }
  );

  const iniciosPeriodo = Array.from({ length: periodoValido }, (_, i) => {
    const d = subMonths(now, periodoValido - 1 - i);
    return startOfMonth(d);
  });
  const inicioPeriodo = iniciosPeriodo[0];
  const fimAtual = endOfMonth(now);

  const todasDespesas = await db.despesa.findMany({
    where: { data: { gte: inicioPeriodo, lte: fimAtual } },
  });

  const totalPorCentro: Record<string, number> = {};
  const totalDespesaGeral = todasDespesas.reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);
  for (const d of todasDespesas) {
    const valor = d.numUnidades * d.valorUnitario;
    totalPorCentro[d.centroCusto] = (totalPorCentro[d.centroCusto] ?? 0) + valor;
  }

  const centros = Object.entries(totalPorCentro)
    .map(([codigo, total]) => ({
      codigo,
      label: CENTRO_LABELS[codigo] ?? codigo,
      total,
      pct: totalDespesaGeral > 0 ? (total / totalDespesaGeral) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  function variacaoKpi(atual: number, anterior: number | null | undefined, labelAnterior: string) {
    if (anterior === null || anterior === undefined || anterior === 0) {
      return <span className="text-xs text-slate-400">—</span>;
    }
    const diff = atual - anterior;
    const isPos = diff >= 0;
    return (
      <span className={`text-xs font-medium ${isPos ? "text-emerald-600" : "text-red-600"}`}>
        {isPos ? "▲" : "▼"} {isPos ? "+" : ""}{formatBRL(diff)} vs {labelAnterior}
      </span>
    );
  }

  const mesAnteriorLabel = anterior
    ? format(subMonths(now, 1), "MMM/yyyy", { locale: ptBR })
    : null;

  const dadosGrafico = meses.map((m) => ({
    mes: m.mes,
    receita: m.receita,
    despesa: m.despesa,
    resultado: m.resultado,
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
        <h2 className="text-2xl font-bold text-slate-800">DRE</h2>
        <FiltroDre atual={String(periodoValido)} />
      </div>
      <p className="text-slate-500 text-sm mb-6">
        Demonstrativo de Resultado — últimos {periodoValido} meses
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Receita (mês)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-xl font-bold text-slate-800">{formatBRL(atual.receita)}</p>
            {variacaoKpi(atual.receita, anterior?.receita, mesAnteriorLabel ?? "")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Despesas (mês)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-xl font-bold text-slate-800">{formatBRL(atual.despesa)}</p>
            {variacaoKpi(atual.despesa, anterior?.despesa, mesAnteriorLabel ?? "")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Resultado (mês)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className={`text-xl font-bold ${atual.resultado >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {formatBRL(atual.resultado)}
            </p>
            {variacaoKpi(atual.resultado, anterior?.resultado, mesAnteriorLabel ?? "")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Ticket Médio/Embrião
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-xl font-bold text-slate-800">{formatBRL(atual.ticketMedio)}</p>
            {variacaoKpi(atual.ticketMedio, anterior?.ticketMedio, mesAnteriorLabel ?? "")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Custo/Embrião
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="text-xl font-bold text-slate-700">
              {atual.embrioes > 0 ? formatBRL(atual.despesa / atual.embrioes) : "—"}
            </p>
            {anterior && anterior.embrioes > 0
              ? variacaoKpi(
                  atual.embrioes > 0 ? atual.despesa / atual.embrioes : 0,
                  anterior.embrioes > 0 ? anterior.despesa / anterior.embrioes : null,
                  mesAnteriorLabel ?? ""
                )
              : <span className="text-xs text-slate-400">—</span>
            }
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Evolução Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <GraficoDre dados={dadosGrafico} />
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Histórico Mensal</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-2xl">
            <TableHeader>
              <TableRow>
                <TableHead>Mês</TableHead>
                <TableHead className="text-right">Embriões Fat.</TableHead>
                <TableHead className="text-right">Receita</TableHead>
                <TableHead className="text-right">Despesas</TableHead>
                <TableHead className="text-right">Resultado</TableHead>
                <TableHead className="text-right">Margem</TableHead>
                <TableHead className="text-right">Ticket Médio</TableHead>
                <TableHead className="text-right">Custo/Emb.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {meses.map((m) => {
                const margem = m.receita > 0
                  ? (m.resultado / m.receita * 100).toFixed(1) + "%"
                  : "—";
                const margemCor = m.receita > 0 && m.resultado >= 0
                  ? "text-emerald-600"
                  : m.receita > 0
                  ? "text-red-600"
                  : "text-slate-500";
                return (
                  <TableRow key={m.mes}>
                    <TableCell className="font-medium capitalize">{m.mes}</TableCell>
                    <TableCell className="text-right">{m.embrioes}</TableCell>
                    <TableCell className="text-right">{formatBRL(m.receita)}</TableCell>
                    <TableCell className="text-right">{formatBRL(m.despesa)}</TableCell>
                    <TableCell className={`text-right font-semibold ${m.resultado >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {formatBRL(m.resultado)}
                    </TableCell>
                    <TableCell className={`text-right font-medium ${margemCor}`}>{margem}</TableCell>
                    <TableCell className="text-right">{m.embrioes > 0 ? formatBRL(m.ticketMedio) : "—"}</TableCell>
                    <TableCell className="text-right text-slate-700">
                      {m.embrioes > 0 ? formatBRL(m.despesa / m.embrioes) : "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-slate-50 font-bold">
                <TableCell>Acumulado</TableCell>
                <TableCell className="text-right">{acumulado.embrioes}</TableCell>
                <TableCell className="text-right">{formatBRL(acumulado.receita)}</TableCell>
                <TableCell className="text-right">{formatBRL(acumulado.despesa)}</TableCell>
                <TableCell className={`text-right ${acumulado.resultado >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {formatBRL(acumulado.resultado)}
                </TableCell>
                <TableCell className={`text-right font-medium ${acumulado.receita > 0 && acumulado.resultado >= 0 ? "text-emerald-600" : acumulado.receita > 0 ? "text-red-600" : "text-slate-500"}`}>
                  {acumulado.receita > 0
                    ? (acumulado.resultado / acumulado.receita * 100).toFixed(1) + "%"
                    : "—"}
                </TableCell>
                <TableCell className="text-right">
                  {acumulado.embrioes > 0 ? formatBRL(acumulado.receita / acumulado.embrioes) : "—"}
                </TableCell>
                <TableCell className="text-right text-slate-700">
                  {acumulado.embrioes > 0 ? formatBRL(acumulado.despesa / acumulado.embrioes) : "—"}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Despesas por Centro de Custo</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Centro</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">% das Despesas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {centros.map((c) => (
                <TableRow key={c.codigo}>
                  <TableCell className="font-medium">{c.label}</TableCell>
                  <TableCell className="text-right">{formatBRL(c.total)}</TableCell>
                  <TableCell className="text-right text-slate-600">{c.pct.toFixed(1)}%</TableCell>
                </TableRow>
              ))}
              {centros.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-slate-400 py-4">
                    Nenhuma despesa no período
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
