import Link from "next/link";
import { getDb } from "@/lib/db";
import { formatDate, formatPercent } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { BotoesPDF } from "./btn-imprimir";

export default async function FechamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string; clienteId?: string; modo?: string }>;
}) {
  const params     = await searchParams;
  const dataStr    = params.data;
  const clienteIdStr = params.clienteId;
  const modo       = params.modo ?? "producao"; // "producao" | "previa"
  const isPrevia   = modo === "previa";

  if (!dataStr || !clienteIdStr) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Parâmetros inválidos. Acesse pelo botão de fechamento na tabela PIVE.</p>
        <Link href="/pive">
          <Button variant="outline" className="mt-4">
            <ArrowLeft size={14} className="mr-2" />Voltar
          </Button>
        </Link>
      </div>
    );
  }

  const clienteId = parseInt(clienteIdStr);
  const inicio = new Date(dataStr + "T00:00:00Z");
  const fim    = new Date(dataStr + "T23:59:59Z");

  const db = await getDb();
  const sessoes = await db.sessaoPive.findMany({
    where: { dataOpu: { gte: inicio, lte: fim }, clienteId },
    include: { doadora: true, touro: true, cliente: true },
    orderBy: { id: "asc" },
  });

  if (sessoes.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Nenhuma sessão encontrada para esta data e cliente.</p>
        <Link href="/pive">
          <Button variant="outline" className="mt-4">
            <ArrowLeft size={14} className="mr-2" />Voltar
          </Button>
        </Link>
      </div>
    );
  }

  const cliente = sessoes[0].cliente;

  const totViaveis = sessoes.reduce((s, x) => s + x.oocitosviaveis, 0);
  const totCiv     = sessoes.reduce((s, x) => s + x.oocitosCiv, 0);
  const totCliv    = sessoes.reduce((s, x) => s + x.clivados, 0);
  const totPrevia  = sessoes.reduce((s, x) => s + x.previa, 0);
  const totProd    = sessoes.reduce((s, x) => s + x.embProduzidos, 0);
  const totEnv     = sessoes.reduce((s, x) => s + x.embEnviadosCampo, 0);
  const totTE      = sessoes.reduce((s, x) => s + x.te, 0);
  const totVT      = sessoes.reduce((s, x) => s + x.vt, 0);
  const totDT      = sessoes.reduce((s, x) => s + x.dt, 0);

  const touroMap: Record<number, { nome: string; viaveis: number; civ: number; cliv: number; previa: number; prod: number; transf: number }> = {};
  for (const s of sessoes) {
    if (!touroMap[s.touroId]) {
      touroMap[s.touroId] = { nome: s.touro.nome, viaveis: 0, civ: 0, cliv: 0, previa: 0, prod: 0, transf: 0 };
    }
    touroMap[s.touroId].viaveis += s.oocitosviaveis;
    touroMap[s.touroId].civ     += s.oocitosCiv;
    touroMap[s.touroId].cliv    += s.clivados;
    touroMap[s.touroId].previa  += s.previa;
    touroMap[s.touroId].prod    += s.embProduzidos;
    touroMap[s.touroId].transf  += s.te + s.vt + s.dt;
  }
  const tourosResumo = Object.values(touroMap);

  const titulo = "Relatório de Produção In Vitro de Embriões";

  function pct(a: number, b: number) {
    return b > 0 ? `${((a / b) * 100).toFixed(0)}%` : "—";
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/pive">
            <Button variant="outline" size="sm">
              <ArrowLeft size={14} className="mr-2" />Voltar
            </Button>
          </Link>
          <h2 className="text-2xl font-bold text-slate-800">{titulo}</h2>
        </div>
        <BotoesPDF data={dataStr} clienteId={clienteId} modoAtual={modo} />
      </div>

      {/* Título na impressão */}
      <h2 className="hidden print:block text-xl font-bold text-center mb-4">{titulo}</h2>

      {/* Seletor de modo */}
      <div className="flex gap-2 mb-4 print:hidden">
        <Link href={`?data=${dataStr}&clienteId=${clienteIdStr}&modo=producao`}>
          <Button size="sm" variant={!isPrevia ? "default" : "outline"}
            className={!isPrevia ? "bg-green-700 hover:bg-green-800" : ""}>
            Produção
          </Button>
        </Link>
        <Link href={`?data=${dataStr}&clienteId=${clienteIdStr}&modo=previa`}>
          <Button size="sm" variant={isPrevia ? "default" : "outline"}
            className={isPrevia ? "bg-blue-700 hover:bg-blue-800" : ""}>
            Prévia D5/D6
          </Button>
        </Link>
      </div>

      {/* Cabeçalho da ficha */}
      <Card className="mb-6 border-green-200 bg-green-50/30">
        <CardContent className="pt-4 pb-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 md:grid-cols-3">
            <div>
              <span className="text-xs font-semibold uppercase text-slate-500">Cliente / Fazenda</span>
              <p className="font-semibold text-slate-800">{cliente.nome}{cliente.fazenda ? ` — ${cliente.fazenda}` : ""}</p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-slate-500">Data OPU</span>
              <p className="font-semibold text-slate-800">{formatDate(new Date(dataStr + "T12:00:00Z"))}</p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-slate-500">Data TE / Cong. / VT</span>
              <p className="font-semibold text-slate-800">
                {sessoes[0].dataTeCongVt ? formatDate(sessoes[0].dataTeCongVt) : <span className="text-slate-400 italic text-sm">—</span>}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-slate-500">Técnico OPU</span>
              <p className="font-semibold text-slate-800">{sessoes[0].tecnicoOpu ?? <span className="text-slate-400 italic text-sm">—</span>}</p>
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-slate-500">LAB. CAMPO</span>
              <p className="font-semibold text-slate-800">{sessoes[0].labCampo ?? <span className="text-slate-400 italic text-sm">—</span>}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de sessões */}
      <Card className="mb-6 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-sm text-slate-600">
            {sessoes.length} doadora{sessoes.length > 1 ? "s" : ""} — {totCiv} oócitos CIV — {isPrevia ? `${totPrevia} prévia` : `${totProd} embriões produzidos`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-200">
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-8 text-center">#</TableHead>
                <TableHead>Doadora / RGD</TableHead>
                <TableHead>Touro</TableHead>
                <TableHead>RGD Touro</TableHead>
                <TableHead className="text-right">Oóc. Viáveis</TableHead>
                <TableHead className="text-right">Oóc. CIV</TableHead>
                <TableHead className="text-right">Clivados</TableHead>
                <TableHead className="text-right">% Cliv.</TableHead>
                {isPrevia && <TableHead className="text-right">Prévia</TableHead>}
                {isPrevia && <TableHead className="text-right">% Prev.</TableHead>}
                {!isPrevia && <TableHead className="text-right">Produção</TableHead>}
                {!isPrevia && <TableHead className="text-right">Env. Campo</TableHead>}
                {!isPrevia && <TableHead className="text-right">TE</TableHead>}
                {!isPrevia && <TableHead className="text-right">VT</TableHead>}
                {!isPrevia && <TableHead className="text-right">DT</TableHead>}
                {!isPrevia && <TableHead className="text-right">% Prod.</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessoes.map((s, i) => (
                <TableRow key={s.id}>
                  <TableCell className="text-center text-slate-400 text-xs">{i + 1}</TableCell>
                  <TableCell className="font-medium">
                    {s.doadora.nome}
                    <span className="block text-xs text-slate-400">{s.doadora.raca}</span>
                  </TableCell>
                  <TableCell>
                    {s.touro.nome}
                    <span className="block text-xs text-slate-400">{s.touro.raca}</span>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">{s.touro.rgd}</TableCell>
                  <TableCell className="text-right">{s.oocitosviaveis}</TableCell>
                  <TableCell className="text-right">{s.oocitosCiv}</TableCell>
                  <TableCell className="text-right">{s.clivados}</TableCell>
                  <TableCell className="text-right font-medium">
                    {s.oocitosviaveis > 0 ? formatPercent(s.clivados / s.oocitosviaveis) : "—"}
                  </TableCell>
                  {isPrevia && <TableCell className="text-right">{s.previa}</TableCell>}
                  {isPrevia && (
                    <TableCell className="text-right font-medium text-blue-700">
                      {s.oocitosviaveis > 0 ? formatPercent(s.previa / s.oocitosviaveis) : "—"}
                    </TableCell>
                  )}
                  {!isPrevia && <TableCell className="text-right">{s.embProduzidos}</TableCell>}
                  {!isPrevia && <TableCell className="text-right">{s.embEnviadosCampo}</TableCell>}
                  {!isPrevia && <TableCell className="text-right">{s.te}</TableCell>}
                  {!isPrevia && <TableCell className="text-right">{s.vt}</TableCell>}
                  {!isPrevia && <TableCell className="text-right">{s.dt}</TableCell>}
                  {!isPrevia && (
                    <TableCell className="text-right font-medium text-green-700">
                      {s.oocitosviaveis > 0 ? formatPercent(s.embProduzidos / s.oocitosviaveis) : "—"}
                    </TableCell>
                  )}
                </TableRow>
              ))}

              {/* Totais */}
              <TableRow className="bg-green-50 font-bold border-t-2 border-green-200">
                <TableCell />
                <TableCell className="text-green-800">TOTAL ({sessoes.length})</TableCell>
                <TableCell /><TableCell />
                <TableCell className="text-right text-green-800">{totViaveis}</TableCell>
                <TableCell className="text-right text-green-800">{totCiv}</TableCell>
                <TableCell className="text-right text-green-800">{totCliv}</TableCell>
                <TableCell className="text-right text-green-800">{pct(totCliv, totViaveis)}</TableCell>
                {isPrevia && <TableCell className="text-right text-green-800">{totPrevia}</TableCell>}
                {isPrevia && <TableCell className="text-right text-green-800">{pct(totPrevia, totViaveis)}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{totProd}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{totEnv}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{totTE}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{totVT}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{totDT}</TableCell>}
                {!isPrevia && <TableCell className="text-right text-green-800">{pct(totProd, totViaveis)}</TableCell>}
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Produção por Touro */}
      {tourosResumo.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-700">
              {isPrevia ? "Prévia por Touro" : "Produção por Touro"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table className="min-w-125">
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Touro</TableHead>
                  <TableHead className="text-right">Oóc. Viáveis</TableHead>
                  <TableHead className="text-right">Oóc. CIV</TableHead>
                  <TableHead className="text-right">Clivados</TableHead>
                  <TableHead className="text-right">% Cliv.</TableHead>
                  {isPrevia  && <TableHead className="text-right">Prévia</TableHead>}
                  {isPrevia  && <TableHead className="text-right">% Prévia</TableHead>}
                  {!isPrevia && <TableHead className="text-right">Produção</TableHead>}
                  {!isPrevia && <TableHead className="text-right">% Prod.</TableHead>}
                  {!isPrevia && <TableHead className="text-right">Transferidos</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {tourosResumo.map((t) => (
                  <TableRow key={t.nome}>
                    <TableCell className="font-medium">{t.nome}</TableCell>
                    <TableCell className="text-right">{t.viaveis}</TableCell>
                    <TableCell className="text-right">{t.civ}</TableCell>
                    <TableCell className="text-right">{t.cliv}</TableCell>
                    <TableCell className="text-right font-medium">{pct(t.cliv, t.viaveis)}</TableCell>
                    {isPrevia  && <TableCell className="text-right">{t.previa}</TableCell>}
                    {isPrevia  && <TableCell className="text-right font-medium text-blue-700">{pct(t.previa, t.viaveis)}</TableCell>}
                    {!isPrevia && <TableCell className="text-right">{t.prod}</TableCell>}
                    {!isPrevia && <TableCell className="text-right font-medium text-green-700">{pct(t.prod, t.viaveis)}</TableCell>}
                    {!isPrevia && <TableCell className="text-right">{t.transf}</TableCell>}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
