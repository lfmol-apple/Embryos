import { getDb } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { CadastroForms } from "./cadastro-forms";
import { FiltroCadastro } from "./filtro-cadastro";

export default async function CadastrosPage() {
  const db = await getDb();
  const verFinanceiro = !!(await getSession()).isEmpresaAdmin;
  const [clientes, doadoras, touros] = await Promise.all([
    db.cliente.findMany({
      orderBy: { nome: "asc" },
      include: {
        sessoesPive:  { select: { embProduzidos: true } },
        faturamentos: { select: { numUnidades: true, valorUnitario: true } },
      },
    }),
    db.doadora.findMany({
      orderBy: { nome: "asc" },
      include: {
        cliente:    { select: { nome: true } },
        sessoesPive: { select: { embProduzidos: true, dataOpu: true } },
      },
    }),
    db.touro.findMany({
      orderBy: { nome: "asc" },
      include: {
        sessoesPive: { select: { embProduzidos: true, te: true, vt: true, dt: true } },
      },
    }),
  ]);

  const clientesComMetrica = clientes.map((c) => ({
    id:            c.id,
    nome:          c.nome,
    fazenda:       c.fazenda,
    razaoSocial:   c.razaoSocial,
    endereco:      c.endereco,
    telefone:      c.telefone,
    numSessoes:    c.sessoesPive.length,
    totalEmbrioes: c.sessoesPive.reduce((s, x) => s + x.embProduzidos, 0),
    totalFaturado: verFinanceiro ? c.faturamentos.reduce((s, f) => s + f.numUnidades * f.valorUnitario, 0) : null,
  }));

  const doadorasComMetrica = doadoras.map((d) => {
    const ultima = d.sessoesPive.reduce<Date | null>((prev, s) =>
      !prev || s.dataOpu > prev ? s.dataOpu : prev, null
    );
    return {
      id:            d.id,
      rgd:           d.rgd,
      nome:          d.nome,
      raca:          d.raca,
      clienteId:     d.clienteId,
      clienteNome:   d.cliente?.nome ?? null,
      numSessoes:    d.sessoesPive.length,
      totalEmbrioes: d.sessoesPive.reduce((s, x) => s + x.embProduzidos, 0),
      ultimaOpu:     ultima ? formatDate(ultima) : null,
    };
  });

  const tourosComMetrica = touros.map((t) => {
    const totalProd  = t.sessoesPive.reduce((s, x) => s + x.embProduzidos, 0);
    const totalFat   = t.sessoesPive.reduce((s, x) => s + x.te + x.vt + x.dt, 0);
    return {
      id:            t.id,
      rgd:           t.rgd,
      nome:          t.nome,
      raca:          t.raca,
      tipoSemen:     t.tipoSemen,
      numSessoes:    t.sessoesPive.length,
      totalEmbrioes: totalProd,
      taxaMedia:     totalProd > 0 ? (totalFat / totalProd) * 100 : null,
    };
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Cadastros</h2>
          <p className="text-slate-500 text-sm">Cadastre clientes, doadoras e touros</p>
        </div>
        <CadastroForms clientes={clientes} />
      </div>
      <FiltroCadastro
        clientes={clientesComMetrica}
        doadoras={doadorasComMetrica}
        touros={tourosComMetrica}
      />
    </div>
  );
}
