import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatBRL, formatDate, formatPercent } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FiltrosRelatorio } from "./filtros";
import { GraficoRelatorio } from "./grafico-relatorio";
import { BotaoImprimir } from "./botao-imprimir";

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{
    tipo?: string;
    entidadeId?: string;
    dataInicio?: string;
    dataFim?: string;
    modo?: string;
    clienteFilter?: string;
    partida?: string;
    filtroDoadora?: string;
    filtroTouro?: string;
  }>;
}) {
  const params = await searchParams;
  const tipo           = params.tipo          ?? "";
  const entidadeId     = params.entidadeId    ?? "";
  const dataInicio     = params.dataInicio    ?? "";
  const dataFim        = params.dataFim       ?? "";
  const modo           = params.modo          ?? "";
  const clienteFilter  = params.clienteFilter ?? "";
  const partida        = params.partida       ?? "";
  const filtroDoadora  = params.filtroDoadora ?? "";
  const filtroTouro    = params.filtroTouro   ?? "";

  const db = await getDb();

  const [doadoras, touros, clientes, estoquePartidasRaw, sessaoPartidasRaw] = await Promise.all([
    db.doadora.findMany({ orderBy: { nome: "asc" } }),
    db.touro.findMany({   orderBy: { nome: "asc" } }),
    db.cliente.findMany({ orderBy: { nome: "asc" } }),
    db.estoqueSemen.findMany({ where: { partida: { not: null } }, select: { touroId: true, partida: true } }),
    db.sessaoPive.findMany({ where: { partida: { not: null } }, select: { touroId: true, partida: true }, distinct: ["touroId", "partida"] }),
  ]);

  const tourosPartidasMap = new Map<number, Set<string>>();
  for (const e of [...estoquePartidasRaw, ...sessaoPartidasRaw]) {
    if (!e.partida) continue;
    if (!tourosPartidasMap.has(e.touroId)) tourosPartidasMap.set(e.touroId, new Set());
    tourosPartidasMap.get(e.touroId)!.add(e.partida);
  }
  const tourosPartidas = [...tourosPartidasMap.entries()].map(([touroId, ps]) => ({ touroId, partidas: [...ps].sort() }));

  const [tecnicosRaw, labsRaw] = await Promise.all([
    db.sessaoPive.findMany({ select: { tecnicoOpu: true }, distinct: ["tecnicoOpu"], where: { tecnicoOpu: { not: null } } }),
    db.sessaoPive.findMany({ select: { labCampo:   true }, distinct: ["labCampo"],   where: { labCampo:   { not: null } } }),
  ]);
  const tecnicos = tecnicosRaw.map((r) => r.tecnicoOpu as string).filter(Boolean).sort();
  const labs     = labsRaw.map((r) => r.labCampo as string).filter(Boolean).sort();

  type SessaoIncluded = Awaited<ReturnType<typeof db.sessaoPive.findMany>>[number] & {
    doadora: { nome: string; raca: string; rgd: string };
    touro:   { nome: string; raca: string; rgd: string };
    cliente: { nome: string; fazenda: string | null };
  };

  let sessoes: SessaoIncluded[] = [];
  let titulo  = "";

  const TIPO_LABELS: Record<string, string> = {
    doadora: "Doadora", touro: "Touro", cliente: "Cliente",
    tecnicoopu: "Técnico OPU", labcampo: "Lab. Campo",
  };

  const dateFilter = (dataInicio || dataFim)
    ? {
        ...(dataInicio ? { gte: new Date(dataInicio) }             : {}),
        ...(dataFim    ? { lte: new Date(dataFim + "T23:59:59Z") } : {}),
      }
    : undefined;

  const clienteFilterId  = clienteFilter  ? parseInt(clienteFilter)  : 0;
  const filtroDoadoraId  = filtroDoadora  ? parseInt(filtroDoadora)   : 0;
  const filtroTouroId    = filtroTouro    ? parseInt(filtroTouro)     : 0;

  if (tipo && entidadeId) {
    const id = parseInt(entidadeId) || 0;
    const clienteFilterNome = clienteFilter ? (clientes.find((x) => x.id === clienteFilterId)?.nome ?? "") : "";

    if      (tipo === "doadora")    { const d = doadoras.find((x) => x.id === id); titulo = `Doadora: ${d?.rgd ? `${d.rgd} — ` : ""}${d?.nome ?? ""}${clienteFilterNome ? ` · ${clienteFilterNome}` : ""}`; }
    else if (tipo === "touro")      { const t = touros.find((x) => x.id === id); titulo = `Touro: ${t?.rgd ? `${t.rgd} — ` : ""}${t?.nome ?? ""}${partida ? ` · Partida ${partida}` : ""}${clienteFilterNome ? ` · ${clienteFilterNome}` : ""}`; }
    else if (tipo === "cliente")    titulo = `Cliente: ${clientes.find((x) => x.id === id)?.nome ?? ""}`;
    else if (tipo === "tecnicoopu") titulo = `Técnico OPU: ${entidadeId}`;
    else if (tipo === "labcampo")   titulo = `Lab. Campo: ${entidadeId}`;

    sessoes = await db.sessaoPive.findMany({
      where: {
        ...(tipo === "doadora"    ? { doadoraId:  id }         : {}),
        ...(tipo === "touro"      ? { touroId:    id }         : {}),
        ...(tipo === "cliente"    ? { clienteId:  id }         : {}),
        ...(tipo === "tecnicoopu" ? { tecnicoOpu: entidadeId } : {}),
        ...(tipo === "labcampo"   ? { labCampo:   entidadeId } : {}),
        ...(dateFilter            ? { dataOpu: dateFilter }    : {}),
        ...((tipo === "doadora" || tipo === "touro") && clienteFilterId > 0 ? { clienteId: clienteFilterId } : {}),
        ...(tipo === "touro" && partida ? { partida } : {}),
        ...(tipo !== "touro"   && filtroTouroId   > 0 ? { touroId:   filtroTouroId }   : {}),
        ...(tipo !== "doadora" && filtroDoadoraId > 0 ? { doadoraId: filtroDoadoraId } : {}),
      },
      include: { doadora: true, touro: true, cliente: true },
      orderBy:  { dataOpu: "asc" },
    }) as SessaoIncluded[];
  }

  // Modo ranking: tipo selecionado, sem entidade específica
  if (tipo && !entidadeId) {
    const TIPO_TITLES: Record<string, string> = {
      doadora: "Ranking de Doadoras", touro: "Ranking de Touros",
      cliente: "Ranking de Clientes", tecnicoopu: "Ranking por Técnico OPU",
      labcampo: "Ranking por Lab. Campo",
    };
    const dtSuffix = dataInicio || dataFim
      ? " · " + [dataInicio, dataFim].filter(Boolean).join(" – ")
      : "";
    titulo = (TIPO_TITLES[tipo] ?? tipo) + dtSuffix;
    sessoes = await db.sessaoPive.findMany({
      where: {
        ...(dateFilter                              ? { dataOpu:   dateFilter }        : {}),
        ...(clienteFilterId > 0 && tipo !== "cliente"  ? { clienteId:  clienteFilterId }  : {}),
        ...(filtroTouroId   > 0 && tipo !== "touro"    ? { touroId:   filtroTouroId }    : {}),
        ...(filtroDoadoraId > 0 && tipo !== "doadora"  ? { doadoraId: filtroDoadoraId }  : {}),
      },
      include: { doadora: true, touro: true, cliente: true },
      orderBy: { dataOpu: "asc" },
    }) as SessaoIncluded[];
  }

  // Modo filtro livre: sem tipo, mas com pelo menos um filtro ativo
  const isFreeFiltroMode = !tipo && !!(clienteFilter || filtroDoadora || filtroTouro || dataInicio || dataFim);
  if (isFreeFiltroMode) {
    const parts: string[] = [];
    if (clienteFilterId > 0) { const c = clientes.find(c => c.id === clienteFilterId); if (c) parts.push(c.nome); }
    if (filtroDoadoraId > 0) { const d = doadoras.find(d => d.id === filtroDoadoraId); if (d) parts.push(d.rgd ? `${d.rgd} — ${d.nome}` : d.nome); }
    if (filtroTouroId   > 0) { const t = touros.find(t => t.id === filtroTouroId);     if (t) parts.push(t.rgd   ? `${t.rgd} — ${t.nome}`   : t.nome); }
    if (dataInicio || dataFim) parts.push([dataInicio && new Date(dataInicio).toLocaleDateString("pt-BR"), dataFim && new Date(dataFim).toLocaleDateString("pt-BR")].filter(Boolean).join(" – "));
    titulo = parts.join(" · ") || "Sessões filtradas";

    sessoes = await db.sessaoPive.findMany({
      where: {
        ...(clienteFilterId > 0 ? { clienteId:  clienteFilterId } : {}),
        ...(filtroDoadoraId > 0 ? { doadoraId:  filtroDoadoraId } : {}),
        ...(filtroTouroId   > 0 ? { touroId:    filtroTouroId }   : {}),
        ...(dateFilter           ? { dataOpu:    dateFilter }      : {}),
      },
      include: { doadora: true, touro: true, cliente: true },
      orderBy: { dataOpu: "asc" },
    }) as SessaoIncluded[];
  }

  // Faturado no período (apenas para cliente)
  let faturadoPeriodo: number | null = null;
  const podeVerFinanceiro = !!(await getSession()).isEmpresaAdmin;
  if (podeVerFinanceiro && tipo === "cliente" && entidadeId) {
    const fatRows = await db.faturamento.findMany({
      where: {
        clienteId: parseInt(entidadeId),
        ...(dateFilter ? { data: dateFilter } : {}),
      },
      select: { numUnidades: true, valorUnitario: true },
    });
    faturadoPeriodo = fatRows.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0);
  }

  // Média do lab
  const todasSessoes = await db.sessaoPive.findMany();
  const mediaLabTaxa = todasSessoes.length > 0
    ? (() => {
        const totalProd = todasSessoes.reduce((s, x) => s + x.embProduzidos, 0);
        const totalFat  = todasSessoes.reduce((s, x) => s + x.te + x.vt + x.dt, 0);
        return totalProd > 0 ? (totalFat / totalProd) * 100 : 0;
      })()
    : 0;

  const totalProd      = sessoes.reduce((s, x) => s + x.embProduzidos, 0);
  const totalFaturavel = sessoes.reduce((s, x) => s + x.te + x.vt + x.dt, 0);
  const totalCiv       = sessoes.reduce((s, x) => s + x.oocitosCiv, 0);
  const totalClivados  = sessoes.reduce((s, x) => s + x.clivados, 0);
  const totalPrevia    = sessoes.reduce((s, x) => s + x.previa, 0);
  const totalViaveis   = sessoes.reduce((s, x) => s + x.oocitosviaveis, 0);
  const totalTE        = sessoes.reduce((s, x) => s + x.te, 0);
  const totalVT        = sessoes.reduce((s, x) => s + x.vt, 0);
  const totalDT        = sessoes.reduce((s, x) => s + x.dt, 0);
  const taxaMedia      = totalProd > 0 ? (totalFaturavel / totalProd) * 100 : 0;
  const pctProducao    = totalViaveis > 0 ? (totalProd / totalViaveis) * 100 : 0;

  const acimaDaMedia = taxaMedia >= mediaLabTaxa;
  const isRankingMode = !!(tipo && !entidadeId);

  // Ranking
  type RankingItem = { id: string; label: string; sessoesCnt: number; doadoras: number; viaveis: number; prod: number; fat: number };
  const rankingRows: RankingItem[] = [];
  if (isRankingMode && sessoes.length > 0) {
    const map = new Map<string, { id: string; label: string; sessoesCnt: number; doadorasSet: Set<number>; viaveis: number; prod: number; fat: number }>();
    for (const s of sessoes) {
      let key = "", label = "";
      if      (tipo === "touro")      { key = String(s.touroId);   label = s.touro.nome;   }
      else if (tipo === "doadora")    { key = String(s.doadoraId); label = s.doadora.nome; }
      else if (tipo === "cliente")    { key = String(s.clienteId); label = s.cliente.nome; }
      else if (tipo === "tecnicoopu") { if (!s.tecnicoOpu) continue; key = label = s.tecnicoOpu; }
      else if (tipo === "labcampo")   { if (!s.labCampo)   continue; key = label = s.labCampo;   }
      else continue;
      if (!map.has(key)) map.set(key, { id: key, label, sessoesCnt: 0, doadorasSet: new Set(), viaveis: 0, prod: 0, fat: 0 });
      const r = map.get(key)!;
      r.sessoesCnt++;
      r.doadorasSet.add(s.doadoraId);
      r.viaveis += s.oocitosviaveis;
      r.prod    += s.embProduzidos;
      r.fat     += s.te + s.vt + s.dt;
    }
    rankingRows.push(
      ...[...map.values()]
        .map((r) => ({ id: r.id, label: r.label, sessoesCnt: r.sessoesCnt, doadoras: r.doadorasSet.size, viaveis: r.viaveis, prod: r.prod, fat: r.fat }))
        .sort((a, b) => b.fat - a.fat)
    );
  }

  function buildChartData() {
    return sessoes.map((s) => {
      const fat  = s.te + s.vt + s.dt;
      const taxa = s.embProduzidos > 0 ? parseFloat(((fat / s.embProduzidos) * 100).toFixed(1)) : 0;
      return { data: formatDate(s.dataOpu), produzidos: s.embProduzidos, faturavel: fat, taxa };
    });
  }

  const isClivagem   = modo === "clivagem";
  const isPrevia     = modo === "previa";
  const colSpanLabel = 1 + (tipo !== "doadora" ? 1 : 0) + (tipo !== "touro" ? 1 : 0) + (tipo !== "cliente" ? 1 : 0);

  // Resumo por partida (quando tipo=touro)
  type PartidaRow = { partida: string | null; sessoes: number; doadoras: Set<number>; viaveis: number; civ: number; clivados: number; prod: number; fat: number };
  const partidaMap: Record<string, PartidaRow> = {};
  if (tipo === "touro") {
    for (const s of sessoes) {
      const key = s.partida ?? "(sem partida)";
      if (!partidaMap[key]) partidaMap[key] = { partida: s.partida ?? null, sessoes: 0, doadoras: new Set(), viaveis: 0, civ: 0, clivados: 0, prod: 0, fat: 0 };
      const e = partidaMap[key];
      e.sessoes++;
      e.doadoras.add(s.doadoraId);
      e.viaveis  += s.oocitosviaveis;
      e.civ      += s.oocitosCiv;
      e.clivados += s.clivados;
      e.prod     += s.embProduzidos;
      e.fat      += s.te + s.vt + s.dt;
    }
  }
  const partidasResumo = Object.values(partidaMap);

  // Resumo por touro — sempre calculado para todos os modos
  type TouroRow = { nome: string; viaveis: number; clivados: number; previa: number; prod: number; te: number; vt: number; dt: number };
  const touroMap: Record<string, TouroRow> = {};
  for (const s of sessoes) {
    const k = s.touro.nome;
    if (!touroMap[k]) touroMap[k] = { nome: k, viaveis: 0, clivados: 0, previa: 0, prod: 0, te: 0, vt: 0, dt: 0 };
    touroMap[k].viaveis  += s.oocitosviaveis;
    touroMap[k].clivados += s.clivados;
    touroMap[k].previa   += s.previa;
    touroMap[k].prod     += s.embProduzidos;
    touroMap[k].te       += s.te;
    touroMap[k].vt       += s.vt;
    touroMap[k].dt       += s.dt;
  }
  const tourosResumo = Object.values(touroMap);

  // Tabela por touro compartilhada (produção)
  const TabelaProducaoPorTouro = () => (
    <Table>
      <TableHeader>
        <TableRow className="bg-slate-50">
          <TableHead>Touro</TableHead>
          <TableHead className="text-right">Oóc. Viáveis</TableHead>
          <TableHead className="text-right">Produzidos</TableHead>
          <TableHead className="text-right">TE</TableHead>
          <TableHead className="text-right">VT</TableHead>
          <TableHead className="text-right">DT</TableHead>
          <TableHead className="text-right">% Prod.</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tourosResumo.map((t) => (
          <TableRow key={t.nome}>
            <TableCell className="font-medium">{t.nome}</TableCell>
            <TableCell className="text-right">{t.viaveis}</TableCell>
            <TableCell className="text-right">{t.prod}</TableCell>
            <TableCell className="text-right">{t.te}</TableCell>
            <TableCell className="text-right">{t.vt}</TableCell>
            <TableCell className="text-right">{t.dt}</TableCell>
            <TableCell className="text-right font-medium text-blue-700">
              {t.viaveis > 0 ? formatPercent(t.prod / t.viaveis) : "—"}
            </TableCell>
          </TableRow>
        ))}
        {tourosResumo.length > 1 && (
          <TableRow className="bg-slate-50 font-semibold border-t-2 text-xs">
            <TableCell className="text-slate-600">Total</TableCell>
            <TableCell className="text-right">{totalViaveis}</TableCell>
            <TableCell className="text-right">{totalProd}</TableCell>
            <TableCell className="text-right">{totalTE}</TableCell>
            <TableCell className="text-right">{totalVT}</TableCell>
            <TableCell className="text-right">{totalDT}</TableCell>
            <TableCell className="text-right text-blue-700">
              {totalViaveis > 0 ? formatPercent(totalProd / totalViaveis) : "—"}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );

  return (
    <div>
      <div className="mb-6 print:mb-4">
        <h2 className="text-2xl font-bold text-slate-800">Relatórios de Performance</h2>
        <p className="text-slate-500 text-sm">
          Selecione um tipo para ver o ranking geral, ou escolha uma entidade específica para o relatório detalhado
        </p>
      </div>

      <FiltrosRelatorio
        doadoras={doadoras}
        touros={touros}
        clientes={clientes}
        tecnicos={tecnicos}
        labs={labs}
        tourosPartidas={tourosPartidas}
        initialTipo={tipo}
        initialEntidadeId={entidadeId}
        initialDataInicio={dataInicio}
        initialDataFim={dataFim}
        initialModo={modo}
        initialClienteFilter={clienteFilter}
        initialPartida={partida}
        initialFiltroDoadora={filtroDoadora}
        initialFiltroTouro={filtroTouro}
      />

      {(tipo || isFreeFiltroMode) && sessoes.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p>Nenhuma sessão encontrada{(entidadeId || isFreeFiltroMode) ? " para os filtros selecionados" : " no período"}.</p>
        </div>
      )}

      {/* ── Modo ranking ── */}
      {isRankingMode && sessoes.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 print:mb-2">
            <h3 className="text-base font-semibold text-slate-700">{titulo}</h3>
            <BotaoImprimir />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Sessões",   value: String(sessoes.length) },
              { label: "Emb. Produzidos", value: String(totalProd) },
              { label: "Faturáveis",      value: String(totalFaturavel) },
              { label: "Taxa Média",      value: totalProd > 0 ? `${taxaMedia.toFixed(1)}%` : "—" },
            ].map((k) => (
              <Card key={k.label} className="border-blue-200">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">{k.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-700">{k.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="text-xs bg-slate-50">
                    <TableHead className="w-8 text-center">#</TableHead>
                    <TableHead>{TIPO_LABELS[tipo] ?? tipo}</TableHead>
                    {(tipo === "touro" || tipo === "cliente") && <TableHead className="text-right">Doadoras</TableHead>}
                    <TableHead className="text-right">Sessões</TableHead>
                    <TableHead className="text-right">Viáveis</TableHead>
                    <TableHead className="text-right">Prod.</TableHead>
                    <TableHead className="text-right">Faturáveis</TableHead>
                    <TableHead className="text-right">% Aprov.</TableHead>
                    <TableHead className="text-right">% Prod.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankingRows.map((r, i) => {
                    const aprov = r.prod    > 0 ? r.fat  / r.prod    : 0;
                    const prod  = r.viaveis > 0 ? r.prod / r.viaveis : 0;
                    return (
                      <TableRow key={r.id} className="text-xs">
                        <TableCell className="text-center text-slate-400 font-mono text-[11px]">{i + 1}</TableCell>
                        <TableCell className="font-medium">{r.label}</TableCell>
                        {(tipo === "touro" || tipo === "cliente") && <TableCell className="text-right">{r.doadoras}</TableCell>}
                        <TableCell className="text-right">{r.sessoesCnt}</TableCell>
                        <TableCell className="text-right">{r.viaveis}</TableCell>
                        <TableCell className="text-right">{r.prod}</TableCell>
                        <TableCell className="text-right font-semibold text-blue-700">{r.fat}</TableCell>
                        <TableCell className="text-right">{r.prod > 0 ? formatPercent(aprov) : "—"}</TableCell>
                        <TableCell className="text-right">{r.viaveis > 0 ? formatPercent(prod) : "—"}</TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-slate-50 font-semibold border-t-2 text-xs">
                    <TableCell />
                    <TableCell className="text-slate-600">Total</TableCell>
                    {(tipo === "touro" || tipo === "cliente") && (
                      <TableCell className="text-right">{new Set(sessoes.map((s) => s.doadoraId)).size}</TableCell>
                    )}
                    <TableCell className="text-right">{sessoes.length}</TableCell>
                    <TableCell className="text-right">{totalViaveis}</TableCell>
                    <TableCell className="text-right">{totalProd}</TableCell>
                    <TableCell className="text-right text-blue-700">{totalFaturavel}</TableCell>
                    <TableCell className="text-right">{totalProd > 0 ? formatPercent(totalFaturavel / totalProd) : "—"}</TableCell>
                    <TableCell className="text-right">{totalViaveis > 0 ? formatPercent(totalProd / totalViaveis) : "—"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {/* ── Modo detalhe: entidade específica selecionada ── */}
      {!isRankingMode && !isFreeFiltroMode && sessoes.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 print:mb-2">
            <h3 className="text-base font-semibold text-slate-700">{titulo}</h3>
            <BotaoImprimir />
          </div>

          {/* KPIs */}
          <div className={`grid grid-cols-2 gap-4 mb-4 ${tipo === "touro" && !isClivagem && !isPrevia ? "md:grid-cols-6" : "md:grid-cols-4"}`}>
            {(isClivagem
              ? [
                  { label: "Sessões",     value: String(sessoes.length) },
                  { label: "Viáveis",     value: String(totalViaveis) },
                  { label: "Clivados",    value: String(totalClivados) },
                  { label: "% Clivagem",  value: totalViaveis > 0 ? `${((totalClivados / totalViaveis) * 100).toFixed(1)}%` : "—" },
                ]
              : isPrevia
              ? [
                  { label: "Sessões",    value: String(sessoes.length) },
                  { label: "Viáveis",    value: String(totalViaveis) },
                  { label: "Prévia",     value: String(totalPrevia) },
                  { label: "% Prévia",   value: totalViaveis > 0 ? `${((totalPrevia / totalViaveis) * 100).toFixed(1)}%` : "—" },
                ]
              : tipo === "touro"
              ? [
                  { label: "Sessões",          value: String(sessoes.length) },
                  { label: "Doadoras",         value: String(new Set(sessoes.map(s => s.doadoraId)).size) },
                  { label: "Oóc. Viáveis",     value: String(totalViaveis) },
                  { label: "Cultivados (CIV)", value: String(totalCiv) },
                  { label: "Produzidos",       value: String(totalProd) },
                  { label: "Faturáveis",       value: String(totalFaturavel) },
                ]
              : [
                  { label: "Sessões",         value: String(sessoes.length) },
                  { label: "Emb. Produzidos", value: String(totalProd) },
                  { label: "Faturáveis",      value: String(totalFaturavel) },
                  { label: "% Produção",      value: totalViaveis > 0 ? `${pctProducao.toFixed(1)}%` : "—" },
                ]
            ).map((k) => (
              <Card key={k.label} className="border-blue-200">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    {k.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-700">{k.value}</p>
                  {k.label === "Faturáveis" && tipo === "touro" && totalViaveis > 0 && (
                    <p className="text-xs text-slate-400 mt-1">% prod: {pctProducao.toFixed(1)}%</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {faturadoPeriodo !== null && (
            <Card className="mb-4 border-emerald-200 print:hidden">
              <CardContent className="pt-4 pb-3">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Total Faturado no Período</p>
                <p className="text-2xl font-bold text-emerald-700">{formatBRL(faturadoPeriodo)}</p>
              </CardContent>
            </Card>
          )}

          {tipo !== "touro" && (
            <Card className="mb-4 border-slate-200 print:hidden">
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">Média do Lab</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-slate-700">{mediaLabTaxa.toFixed(1)}%</p>
                <p className={`text-xs mt-1 ${acimaDaMedia ? "text-green-600" : "text-red-500"}`}>
                  Esta entidade: {totalProd > 0 ? `${taxaMedia.toFixed(1)}%` : "—"} | Lab: {mediaLabTaxa.toFixed(1)}%
                  {totalProd > 0 && (acimaDaMedia ? " ▲ Acima da média" : " ▼ Abaixo da média")}
                </p>
              </CardContent>
            </Card>
          )}

          {tipo !== "touro" && (
            <Card className="mb-6 print:hidden">
              <CardContent className="pt-4">
                <GraficoRelatorio dados={buildChartData()} />
              </CardContent>
            </Card>
          )}

          {/* Clivagem por Touro */}
          {isClivagem && tourosResumo.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-700">Clivagem por Touro</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>Touro</TableHead>
                      <TableHead className="text-right">Oóc. Viáveis</TableHead>
                      <TableHead className="text-right">Clivados</TableHead>
                      <TableHead className="text-right">% Clivagem</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tourosResumo.map((t) => (
                      <TableRow key={t.nome}>
                        <TableCell className="font-medium">{t.nome}</TableCell>
                        <TableCell className="text-right">{t.viaveis}</TableCell>
                        <TableCell className="text-right">{t.clivados}</TableCell>
                        <TableCell className="text-right font-medium text-blue-700">
                          {t.viaveis > 0 ? formatPercent(t.clivados / t.viaveis) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Prévia por Touro */}
          {isPrevia && tourosResumo.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-700">Prévia por Touro</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>Touro</TableHead>
                      <TableHead className="text-right">Oóc. Viáveis</TableHead>
                      <TableHead className="text-right">Prévia</TableHead>
                      <TableHead className="text-right">% Prévia</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tourosResumo.map((t) => (
                      <TableRow key={t.nome}>
                        <TableCell className="font-medium">{t.nome}</TableCell>
                        <TableCell className="text-right">{t.viaveis}</TableCell>
                        <TableCell className="text-right">{t.previa}</TableCell>
                        <TableCell className="text-right font-medium text-blue-700">
                          {t.viaveis > 0 ? formatPercent(t.previa / t.viaveis) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Produção por Touro — modo produção, apenas quando há múltiplos touros */}
          {!isClivagem && !isPrevia && tipo !== "touro" && tourosResumo.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-700">Produção por Touro</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <TabelaProducaoPorTouro />
              </CardContent>
            </Card>
          )}

          {/* Para touro: tabela resumo por partida */}
          {tipo === "touro" && sessoes.some(s => s.partida) && (
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>Partida</TableHead>
                      <TableHead className="text-right">Sessões</TableHead>
                      <TableHead className="text-right">Doadoras</TableHead>
                      <TableHead className="text-right">Viáveis</TableHead>
                      <TableHead className="text-right">Cultivados</TableHead>
                      <TableHead className="text-right">Produzidos</TableHead>
                      <TableHead className="text-right">Faturáveis</TableHead>
                      <TableHead className="text-right">% Prod.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partidasResumo.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-slate-400 py-6">Sem dados</TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {partidasResumo.map((r, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              {r.partida ? (
                                <span className="font-mono text-xs font-semibold text-slate-700">{r.partida}</span>
                              ) : (
                                <span className="text-slate-400 text-xs italic">sem partida</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">{r.sessoes}</TableCell>
                            <TableCell className="text-right font-semibold">{r.doadoras.size}</TableCell>
                            <TableCell className="text-right">{r.viaveis}</TableCell>
                            <TableCell className="text-right">{r.civ}</TableCell>
                            <TableCell className="text-right">{r.prod}</TableCell>
                            <TableCell className="text-right font-semibold text-blue-700">{r.fat}</TableCell>
                            <TableCell className="text-right font-medium">
                              {r.viaveis > 0 ? formatPercent(r.prod / r.viaveis) : "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-slate-50 font-semibold border-t-2">
                          <TableCell className="text-slate-600">Total</TableCell>
                          <TableCell className="text-right">{sessoes.length}</TableCell>
                          <TableCell className="text-right">{new Set(sessoes.map(s => s.doadoraId)).size}</TableCell>
                          <TableCell className="text-right">{totalViaveis}</TableCell>
                          <TableCell className="text-right">{totalCiv}</TableCell>
                          <TableCell className="text-right">{totalProd}</TableCell>
                          <TableCell className="text-right text-blue-700">{totalFaturavel}</TableCell>
                          <TableCell className="text-right">
                            {totalViaveis > 0 ? `${pctProducao.toFixed(0)}%` : "—"}
                          </TableCell>
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Tabela detalhada por sessão (não-touro) */}
          {tipo !== "touro" && (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="text-xs">
                    <TableHead className="whitespace-nowrap">Data OPU</TableHead>
                    {tipo !== "doadora" && <TableHead>Doadora</TableHead>}
                    {tipo !== "touro"   && <TableHead>Touro</TableHead>}
                    {tipo !== "cliente" && tipo !== "tecnicoopu" && tipo !== "labcampo" && <TableHead>Cliente</TableHead>}
                    <TableHead className="text-right whitespace-nowrap">Viáveis</TableHead>
                    <TableHead className="text-right">CIV</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Cliv.</TableHead>
                    <TableHead className="text-right whitespace-nowrap">% Cliv.</TableHead>
                    {isPrevia && <TableHead className="text-right">Prévia</TableHead>}
                    {isPrevia && <TableHead className="text-right whitespace-nowrap">% Prev.</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right whitespace-nowrap">Prod.</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right">TE</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right">VT</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right">DT</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right whitespace-nowrap">% Aprov.</TableHead>}
                    {!isClivagem && !isPrevia && <TableHead className="text-right whitespace-nowrap">% Prod.</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessoes.map((s) => {
                    const fat   = s.te + s.vt + s.dt;
                    const aprov = s.embProduzidos > 0 ? fat / s.embProduzidos : 0;
                    const prod  = s.oocitosviaveis > 0 ? s.embProduzidos / s.oocitosviaveis : 0;
                    return (
                      <TableRow key={s.id} className="text-xs">
                        <TableCell className="whitespace-nowrap">
                          {formatDate(s.dataOpu)}
                          {s.tecnicoOpu && (
                            <span className="block text-slate-400 mt-0.5">{s.tecnicoOpu}</span>
                          )}
                        </TableCell>
                        {tipo !== "doadora" && (
                          <TableCell>
                            {s.doadora.nome}
                            {s.doadora.rgd && <span className="block text-slate-400 mt-0.5">{s.doadora.rgd}</span>}
                          </TableCell>
                        )}
                        {tipo !== "touro" && (
                          <TableCell>
                            {s.touro.nome}
                            {s.touro.rgd && <span className="block text-slate-400 mt-0.5">{s.touro.rgd}</span>}
                          </TableCell>
                        )}
                        {tipo !== "cliente" && tipo !== "tecnicoopu" && tipo !== "labcampo" && (
                          <TableCell>
                            {s.cliente.nome}
                            {s.cliente.fazenda && (
                              <span className="block text-slate-400 mt-0.5">{s.cliente.fazenda}</span>
                            )}
                          </TableCell>
                        )}
                        <TableCell className="text-right">{s.oocitosviaveis}</TableCell>
                        <TableCell className="text-right">{s.oocitosCiv}</TableCell>
                        <TableCell className="text-right">{s.clivados}</TableCell>
                        <TableCell className="text-right font-medium">
                          {s.oocitosviaveis > 0 ? formatPercent(s.clivados / s.oocitosviaveis) : "—"}
                        </TableCell>
                        {isPrevia && <TableCell className="text-right">{s.previa}</TableCell>}
                        {isPrevia && (
                          <TableCell className="text-right font-medium">
                            {s.oocitosviaveis > 0 ? formatPercent(s.previa / s.oocitosviaveis) : "—"}
                          </TableCell>
                        )}
                        {!isClivagem && !isPrevia && <TableCell className="text-right">{s.embProduzidos}</TableCell>}
                        {!isClivagem && !isPrevia && <TableCell className="text-right">{s.te}</TableCell>}
                        {!isClivagem && !isPrevia && <TableCell className="text-right">{s.vt}</TableCell>}
                        {!isClivagem && !isPrevia && <TableCell className="text-right">{s.dt}</TableCell>}
                        {!isClivagem && !isPrevia && <TableCell className="text-right font-medium">{formatPercent(aprov)}</TableCell>}
                        {!isClivagem && !isPrevia && <TableCell className="text-right font-medium">{formatPercent(prod)}</TableCell>}
                      </TableRow>
                    );
                  })}

                  <TableRow className="bg-slate-50 font-semibold border-t-2">
                    <TableCell colSpan={colSpanLabel} className="text-slate-600">
                      Total ({sessoes.length} sessões)
                    </TableCell>
                    <TableCell className="text-right">{totalViaveis}</TableCell>
                    <TableCell className="text-right">{totalCiv}</TableCell>
                    <TableCell className="text-right">{totalClivados}</TableCell>
                    <TableCell className="text-right">
                      {totalViaveis > 0 ? `${((totalClivados / totalViaveis) * 100).toFixed(0)}%` : "—"}
                    </TableCell>
                    {isPrevia && <TableCell className="text-right">{totalPrevia}</TableCell>}
                    {isPrevia && (
                      <TableCell className="text-right">
                        {totalViaveis > 0 ? `${((totalPrevia / totalViaveis) * 100).toFixed(0)}%` : "—"}
                      </TableCell>
                    )}
                    {!isClivagem && !isPrevia && <TableCell className="text-right">{totalProd}</TableCell>}
                    {!isClivagem && !isPrevia && <TableCell className="text-right">{totalTE}</TableCell>}
                    {!isClivagem && !isPrevia && <TableCell className="text-right">{totalVT}</TableCell>}
                    {!isClivagem && !isPrevia && <TableCell className="text-right">{totalDT}</TableCell>}
                    {!isClivagem && !isPrevia && (
                      <TableCell className="text-right">
                        {totalProd > 0 ? `${taxaMedia.toFixed(0)}%` : "—"}
                      </TableCell>
                    )}
                    {!isClivagem && !isPrevia && (
                      <TableCell className="text-right">
                        {totalViaveis > 0 ? `${pctProducao.toFixed(0)}%` : "—"}
                      </TableCell>
                    )}
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          )}
        </>
      )}

      {/* ── Modo filtro livre (sem tipo selecionado) ── */}
      {isFreeFiltroMode && sessoes.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 print:mb-2">
            <h3 className="text-base font-semibold text-slate-700">{titulo}</h3>
            <BotaoImprimir />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            {[
              { label: "Sessões",         value: String(sessoes.length) },
              { label: "Emb. Produzidos", value: String(totalProd) },
              { label: "Faturáveis",      value: String(totalFaturavel) },
              { label: "% Produção",      value: totalViaveis > 0 ? `${pctProducao.toFixed(1)}%` : "—" },
            ].map((k) => (
              <Card key={k.label} className="border-blue-200">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs font-medium text-slate-500 uppercase tracking-wide">{k.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-700">{k.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {tourosResumo.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-slate-700">Produção por Touro</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <TabelaProducaoPorTouro />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="text-xs">
                    <TableHead className="whitespace-nowrap">Data OPU</TableHead>
                    <TableHead>Doadora</TableHead>
                    <TableHead>Touro</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead className="text-right">Viáveis</TableHead>
                    <TableHead className="text-right">Prod.</TableHead>
                    <TableHead className="text-right">TE</TableHead>
                    <TableHead className="text-right">VT</TableHead>
                    <TableHead className="text-right">DT</TableHead>
                    <TableHead className="text-right">% Prod.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessoes.map((s) => {
                    const prod = s.oocitosviaveis > 0 ? s.embProduzidos / s.oocitosviaveis : 0;
                    return (
                      <TableRow key={s.id} className="text-xs">
                        <TableCell className="whitespace-nowrap">{formatDate(s.dataOpu)}</TableCell>
                        <TableCell>
                          {s.doadora.nome}
                          {s.doadora.rgd && <span className="block text-slate-400 mt-0.5">{s.doadora.rgd}</span>}
                        </TableCell>
                        <TableCell>{s.touro.nome}</TableCell>
                        <TableCell>{s.cliente.nome}</TableCell>
                        <TableCell className="text-right">{s.oocitosviaveis}</TableCell>
                        <TableCell className="text-right">{s.embProduzidos}</TableCell>
                        <TableCell className="text-right">{s.te}</TableCell>
                        <TableCell className="text-right">{s.vt}</TableCell>
                        <TableCell className="text-right">{s.dt}</TableCell>
                        <TableCell className="text-right font-medium text-blue-700">
                          {s.oocitosviaveis > 0 ? formatPercent(prod) : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-slate-50 font-semibold border-t-2 text-xs">
                    <TableCell colSpan={4} className="text-slate-600">Total ({sessoes.length} sessões)</TableCell>
                    <TableCell className="text-right">{totalViaveis}</TableCell>
                    <TableCell className="text-right">{totalProd}</TableCell>
                    <TableCell className="text-right">{totalTE}</TableCell>
                    <TableCell className="text-right">{totalVT}</TableCell>
                    <TableCell className="text-right">{totalDT}</TableCell>
                    <TableCell className="text-right text-blue-700">
                      {totalViaveis > 0 ? formatPercent(totalProd / totalViaveis) : "—"}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
