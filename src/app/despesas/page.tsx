import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatBRL } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DespesaForm } from "./despesa-form";
import { FiltrosDespesas } from "./filtros-despesas";
import { TabelaDespesas } from "./tabela-despesas";
import { GraficoDespesas } from "./grafico-despesas";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma";

const LABELS_CENTRO: Record<string, string> = {
  RH: "RH", MEIOS: "Meios de Cultura", DESCARTAVEIS: "Descartáveis",
  ALUGUEL: "Aluguel", GASES: "Gases", OUTROS: "Outros",
};

type SearchParams = Promise<{
  centroCusto?: string;
  status?: string;
  de?: string;
  ate?: string;
  q?: string;
}>;

function buildMesLabel(ano: number, mes: number): string {
  const d = new Date(ano, mes - 1, 1);
  return d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
}

export default async function DespesasPage({ searchParams }: { searchParams: SearchParams }) {
  const [db, session] = await Promise.all([getDb(), getSession()]);
  const isEmpresaAdmin = session.isEmpresaAdmin ?? true;
  const params = await searchParams;

  const hoje  = new Date();
  const hoje0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());

  const where: Prisma.DespesaWhereInput = {};

  if (params.centroCusto) where.centroCusto = params.centroCusto;

  if (params.status === "VENCIDO") {
    where.status     = { not: "PAGO" };
    where.vencimento = { lt: hoje0 };
  } else if (params.status === "A_PAGAR") {
    where.status = "A_PAGAR";
  } else if (params.status === "PAGO") {
    where.status = "PAGO";
  }

  if (params.de || params.ate) {
    const dataFilter: Prisma.DateTimeFilter<"Despesa"> = {};
    if (params.de)  dataFilter.gte = new Date(params.de);
    if (params.ate) dataFilter.lte = new Date(params.ate);
    where.data = dataFilter;
  }

  if (params.q) {
    where.motivo = { contains: params.q };
  }

  const [despesas, todasParaKpi] = await Promise.all([
    db.despesa.findMany({ where, orderBy: { data: "desc" } }),
    db.despesa.findMany({ orderBy: { data: "desc" } }),
  ]);

  const total   = todasParaKpi.reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);
  const pago    = todasParaKpi.filter((d) => d.status === "PAGO").reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);
  const aPagar  = todasParaKpi.filter((d) => d.status !== "PAGO" && (!d.vencimento || new Date(d.vencimento) >= hoje0)).reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);
  const vencido = todasParaKpi.filter((d) => d.status !== "PAGO" && d.vencimento && new Date(d.vencimento) < hoje0).reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);

  const vencidasLista = todasParaKpi.filter((d) => d.status !== "PAGO" && d.vencimento && new Date(d.vencimento) < hoje0);
  const totalVencido  = vencidasLista.reduce((s, d) => s + d.numUnidades * d.valorUnitario, 0);

  const centroCustoMap: Record<string, number> = {};
  for (const d of todasParaKpi) {
    centroCustoMap[d.centroCusto] = (centroCustoMap[d.centroCusto] ?? 0) + d.numUnidades * d.valorUnitario;
  }
  const porCentro = Object.entries(centroCustoMap)
    .map(([c, v]) => ({ chave: c, centro: LABELS_CENTRO[c] ?? c, valor: v }))
    .sort((a, b) => b.valor - a.valor);

  const seis = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - (5 - i), 1);
    return { ano: d.getFullYear(), mes: d.getMonth() + 1 };
  });

  const dadosGrafico = seis.map(({ ano, mes }) => {
    const entry: { mes: string; [k: string]: number | string } = { mes: buildMesLabel(ano, mes) };
    for (const c of ["RH", "MEIOS", "DESCARTAVEIS", "ALUGUEL", "GASES", "OUTROS"]) entry[c] = 0;
    for (const d of todasParaKpi) {
      const dd = new Date(d.data);
      if (dd.getFullYear() === ano && dd.getMonth() + 1 === mes) {
        entry[d.centroCusto] = ((entry[d.centroCusto] as number) ?? 0) + d.numUnidades * d.valorUnitario;
      }
    }
    return entry;
  });

  const filtroDefaults = {
    centroCusto: params.centroCusto ?? "",
    status:      params.status      ?? "",
    de:          params.de          ?? "",
    ate:         params.ate         ?? "",
    q:           params.q           ?? "",
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Despesas</h2>
          <p className="text-slate-500 text-sm">Controle de custos e contas a pagar</p>
        </div>
        <DespesaForm />
      </div>

      {vencidasLista.length > 0 && (
        <Link href="/despesas?status=VENCIDO">
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center justify-between hover:bg-amber-100 transition-colors cursor-pointer">
            <span>
              <strong>{vencidasLista.length} despesa{vencidasLista.length > 1 ? "s" : ""} vencida{vencidasLista.length > 1 ? "s" : ""}</strong>
              {" "}— total de {formatBRL(totalVencido)} em aberto
            </span>
            <span className="text-xs font-medium underline underline-offset-2">Ver vencidas →</span>
          </div>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 mb-6 md:grid-cols-4">
        {[
          { label: "Total",    value: formatBRL(total),   cor: "text-slate-800"   },
          { label: "Pago",     value: formatBRL(pago),    cor: "text-emerald-600" },
          { label: "A Pagar",  value: formatBRL(aPagar),  cor: "text-amber-600"   },
          { label: "Vencido",  value: formatBRL(vencido), cor: "text-red-600"     },
        ].map((k) => (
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Por Centro de Custo</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Centro</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right w-12">%</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {porCentro.map((c) => (
                  <TableRow key={c.chave}>
                    <TableCell className="font-medium">{c.centro}</TableCell>
                    <TableCell className="text-right">
                      <span>{formatBRL(c.valor)}</span>
                      <div className="mt-1 h-1.5 w-full bg-slate-100 rounded overflow-hidden">
                        <div
                          className="bg-green-600 h-1.5 rounded"
                          style={{ width: total > 0 ? `${(c.valor / total) * 100}%` : "0%" }}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-slate-500 text-xs">
                      {total > 0 ? `${((c.valor / total) * 100).toFixed(0)}%` : "0%"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Evolução Mensal por Centro</CardTitle>
          </CardHeader>
          <CardContent>
            <GraficoDespesas dados={dadosGrafico} />
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-4">
          <FiltrosDespesas defaults={filtroDefaults} />
        </CardContent>
        <CardContent className="p-0">
          <TabelaDespesas despesas={despesas} isEmpresaAdmin={isEmpresaAdmin} />
        </CardContent>
      </Card>
    </div>
  );
}
