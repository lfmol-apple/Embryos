import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Snowflake } from "lucide-react";
import { formatDate } from "@/lib/format";

import { SemenForm } from "./semen-form";
import { EmbrioForm } from "./embrio-form";
import { EstoqueSemenFiltros } from "./estoque-filtros";
import { EmbriaoFiltros } from "./embrio-filtros";

export default async function SemenPage() {
  const [db, session] = await Promise.all([getDb(), getSession()]);
  const isEmpresaAdmin = session.isEmpresaAdmin ?? true;
  const [touros, clientes, estoque, embrioes, sessoes] = await Promise.all([
    db.touro.findMany({ orderBy: { nome: "asc" } }),
    db.cliente.findMany({ orderBy: { nome: "asc" } }),
    db.estoqueSemen.findMany({
      include: {
        touro: { select: { id: true, nome: true, raca: true } },
      },
      orderBy: { criadoEm: "desc" },
    }),
    db.embriaoCriopreservado.findMany({
      include: {
        sessao: {
          include: {
            doadora: { select: { id: true, nome: true, rgd: true } },
            touro:   { select: { id: true, nome: true } },
            cliente: { select: { id: true, nome: true } },
          },
        },
      },
      orderBy: { criadoEm: "desc" },
    }),
    db.sessaoPive.findMany({
      include: {
        doadora: { select: { nome: true } },
        touro:   { select: { nome: true } },
      },
      orderBy: { dataOpu: "desc" },
    }),
  ]);

  const sessoesOpts = sessoes.map((s) => ({
    id: s.id,
    label: `${formatDate(s.dataOpu)} — ${s.doadora.nome} × ${s.touro.nome}`,
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Banco de Sêmen e Embriões</h2>
          <p className="text-slate-500 text-sm">Controle de sêmen e embriões criopreservados</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <EmbrioForm sessoes={sessoesOpts} />
          <SemenForm touros={touros} clientes={clientes} />
        </div>
      </div>

      {/* Estoque de Sêmen — filtros + tabela */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Estoque de Sêmen</CardTitle>
        </CardHeader>
        <CardContent>
          <EstoqueSemenFiltros
            estoque={estoque}
            touros={touros.map((t) => ({ id: t.id, nome: t.nome }))}
            clientes={clientes.map((c) => ({ id: c.id, nome: c.nome }))}
          />
        </CardContent>
      </Card>

      {/* Embriões Criopreservados */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Snowflake size={15} className="text-cyan-500" /> Embriões Criopreservados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmbriaoFiltros embrioes={embrioes} isEmpresaAdmin={isEmpresaAdmin} />
        </CardContent>
      </Card>
    </div>
  );
}
