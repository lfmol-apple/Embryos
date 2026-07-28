import { getDb } from "@/lib/db";
import { subMonths, startOfMonth } from "date-fns";
import { DashboardInterativo } from "./dashboard-interativo";

export default async function Dashboard() {
  const db = await getDb();
  const inicio12m = startOfMonth(subMonths(new Date(), 11));

  const [sessoes, faturamentos, despesas, clientes] = await Promise.all([
    db.sessaoPive.findMany({
      where: { dataOpu: { gte: inicio12m } },
      include: {
        doadora: { select: { id: true, raca: true } },
        touro:   { select: { id: true, raca: true } },
      },
      orderBy: { dataOpu: "asc" },
    }),
    db.faturamento.findMany({ where: { data: { gte: inicio12m } }, orderBy: { data: "asc" } }),
    db.despesa.findMany({ where: { data: { gte: inicio12m } }, orderBy: { data: "asc" } }),
    db.cliente.findMany({ orderBy: { nome: "asc" } }),
  ]);

  const mesesSet = new Set<string>();
  for (let i = 11; i >= 0; i--) {
    const d = subMonths(new Date(), i);
    mesesSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  const meses = [...mesesSet].sort();

  return (
    <DashboardInterativo
      sessoes={sessoes.map((s) => ({
        id:           s.id,
        dataOpu:      s.dataOpu.toISOString().substring(0, 10),
        clienteId:    s.clienteId,
        doadoraId:    s.doadoraId,
        doadoraRaca:  s.doadora.raca,
        touroId:      s.touroId,
        touroRaca:    s.touro.raca,
        oocitosTotal: s.oocitosTotal,
        oocitosviaveis: s.oocitosviaveis,
        oocitosCiv:   s.oocitosCiv,
        clivados:     s.clivados,
        embProduzidos: s.embProduzidos,
        te: s.te,
        vt: s.vt,
        dt: s.dt,
      }))}
      faturamentos={faturamentos.map((f) => ({
        id:           f.id,
        data:         f.data.toISOString().substring(0, 10),
        clienteId:    f.clienteId,
        produto:      f.produto,
        numUnidades:  f.numUnidades,
        valorUnitario: f.valorUnitario,
        status:       f.status,
        vencimento:   f.vencimento.toISOString().substring(0, 10),
      }))}
      despesas={despesas.map((d) => ({
        id:           d.id,
        data:         d.data.toISOString().substring(0, 10),
        centroCusto:  d.centroCusto,
        numUnidades:  d.numUnidades,
        valorUnitario: d.valorUnitario,
        status:       d.status,
        vencimento:   d.vencimento?.toISOString().substring(0, 10) ?? null,
      }))}
      clientes={clientes.map((c) => ({ id: c.id, nome: c.nome }))}
      meses={meses}
    />
  );
}
