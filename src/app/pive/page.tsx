import { getDb } from "@/lib/db";
import { formatPercent } from "@/lib/format";
import { PiveForm } from "./pive-form";
import { FiltrosPive } from "./filtros-pive";
import { PiveInterativo } from "./pive-interativo";
import type { SessaoUI } from "./pive-interativo";
import { Suspense } from "react";
import { getSession } from "@/lib/session";

interface SearchParams {
  doadoraId?: string;
  touroId?: string;
  clienteId?: string;
  de?: string;
  ate?: string;
}

export default async function PivePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [db, session] = await Promise.all([getDb(), getSession()]);
  const isEmpresaAdmin = session.isEmpresaAdmin ?? true;
  const params = await searchParams;

  const [todasSessoes, doadoras, touros, clientes, estoques] = await Promise.all([
    db.sessaoPive.findMany({
      orderBy: { dataOpu: "desc" },
      include: { doadora: true, touro: true, cliente: true },
    }),
    db.doadora.findMany({ orderBy: { nome: "asc" } }),
    db.touro.findMany({ orderBy: { nome: "asc" } }),
    db.cliente.findMany({ orderBy: { nome: "asc" } }),
    db.estoqueSemen.findMany({
      where: { numPalhetas: { gt: 0 } },
      include: { cliente: { select: { nome: true } } },
      orderBy: [{ touroId: "asc" }, { criadoEm: "desc" }],
    }),
  ]);

  const sessoesFiltradas = todasSessoes.filter((s) => {
    if (params.doadoraId && s.doadoraId !== parseInt(params.doadoraId)) return false;
    if (params.touroId && s.touroId !== parseInt(params.touroId)) return false;
    if (params.clienteId && s.clienteId !== parseInt(params.clienteId)) return false;
    if (params.de && s.dataOpu < new Date(params.de)) return false;
    if (params.ate) {
      const ate = new Date(params.ate);
      ate.setDate(ate.getDate() + 1);
      if (s.dataOpu >= ate) return false;
    }
    return true;
  });

  const sessoes: SessaoUI[] = sessoesFiltradas.map((s) => ({
    id: s.id,
    dataOpu: s.dataOpu.toISOString(),
    doadoraId: s.doadoraId,
    doadoraNome: s.doadora.nome,
    doadoraRaca: s.doadora.raca,
    touroId: s.touroId,
    touroNome: s.touro.nome,
    touroRaca: s.touro.raca,
    clienteId: s.clienteId,
    clienteNome: s.cliente.nome,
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
  }));

  const totalProd      = sessoes.reduce((a, s) => a + s.embProduzidos, 0);
  const totalFaturavel = sessoes.reduce((a, s) => a + s.te + s.vt + s.dt, 0);
  const taxaMedia      = totalProd > 0 ? totalFaturavel / totalProd : 0;
  const mediaEmbSessao = sessoes.length > 0 ? totalFaturavel / sessoes.length : 0;

  const estoquesUI = estoques.map((e) => ({
    id: e.id,
    touroId: e.touroId,
    clienteId: e.clienteId,
    tipoSemen: e.tipoSemen,
    partida: e.partida,
    tipoPartida: e.tipoPartida,
    numPalhetas: e.numPalhetas,
    botijao: e.botijao,
    caneco: e.caneco,
    rack: e.rack,
    observacoes: e.observacoes,
    cliente: e.cliente,
  }));

  return (
    <div>
      <div className="relative rounded-2xl overflow-hidden mb-6 h-32">
        <img src="/hero-lab.jpg" alt="Lab" className="w-full h-full object-cover object-center" />
        <div
          className="absolute inset-0 flex items-center justify-between gap-3 px-4 sm:px-6"
          style={{ background: "linear-gradient(to right, rgba(10,31,10,0.9) 40%, rgba(10,31,10,0.4) 100%)" }}
        >
          <div>
            <h2 className="text-2xl font-bold text-white">PIVE</h2>
            <p className="text-green-300 text-sm">Controle de Produção In Vitro de Embriões</p>
          </div>
          <PiveForm doadoras={doadoras} touros={touros} clientes={clientes} estoques={estoques} podeFaturar={isEmpresaAdmin} />
        </div>
      </div>

      <Suspense>
        <FiltrosPive doadoras={doadoras} touros={touros} clientes={clientes} />
      </Suspense>

      {sessoes.length > 0 && (
        <p className="text-sm text-slate-500 mb-3">
          {sessoes.length} {sessoes.length === 1 ? "sessão" : "sessões"}
          {" · "}Média: {mediaEmbSessao.toFixed(1)} emb/sessão
          {" · "}Taxa média: {formatPercent(taxaMedia)}
        </p>
      )}

      <PiveInterativo
        sessoes={sessoes}
        doadoras={doadoras}
        touros={touros}
        clientes={clientes}
        estoques={estoquesUI}
        isEmpresaAdmin={isEmpresaAdmin}
      />
    </div>
  );
}
