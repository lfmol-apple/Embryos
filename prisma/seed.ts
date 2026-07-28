import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function dt(s: string): Date {
  return new Date(s + "T12:00:00Z");
}

async function main() {
  // ── USUÁRIO ──────────────────────────────────────────────────────────────────
  const senhaHash = await bcrypt.hash("pive2026", 10);
  await prisma.usuario.upsert({
    where:  { login: "felipe" },
    update: {},
    create: { nome: "Felipe", login: "felipe", senha: senhaHash },
  });

  // ── CLIENTES ─────────────────────────────────────────────────────────────────
  const progene = await prisma.cliente.create({ data: { nome: "Progene Reprodução Bovina", fazenda: "Progene" } });
  const joao    = await prisma.cliente.create({ data: { nome: "João Silva",        fazenda: "Fazenda Belo Horizonte" } });
  const jose    = await prisma.cliente.create({ data: { nome: "José Ferreira",     fazenda: "Fazenda Ferros" } });
  const luiz    = await prisma.cliente.create({ data: { nome: "Luiz Costa",        fazenda: "Fazenda Santa Maria" } });
  const carlos  = await prisma.cliente.create({ data: { nome: "Carlos Mendes",     fazenda: "Agropecuária Mendes" } });
  const ana     = await prisma.cliente.create({ data: { nome: "Ana Paula Ramos",   fazenda: "Fazenda Nova Esperança" } });

  // ── DOADORAS ─────────────────────────────────────────────────────────────────
  const abc  = await prisma.doadora.create({ data: { rgd: "ABC-1234",  nome: "ABC-1234",  raca: "GIR"    } });
  const ichg = await prisma.doadora.create({ data: { rgd: "ICHG-976", nome: "ICHG-976", raca: "GIR"    } });
  const ijg  = await prisma.doadora.create({ data: { rgd: "IJG-456",  nome: "IJG-456",  raca: "GIR"    } });
  const mgg  = await prisma.doadora.create({ data: { rgd: "MGG-221",  nome: "MGG-221",  raca: "GUZERÁ" } });
  const pnt  = await prisma.doadora.create({ data: { rgd: "PNT-089",  nome: "PNT-089",  raca: "NELORE" } });
  const jfs  = await prisma.doadora.create({ data: { rgd: "JFS-512",  nome: "JFS-512",  raca: "NELORE" } });

  // ── TOUROS ───────────────────────────────────────────────────────────────────
  const gav  = await prisma.touro.create({ data: { rgd: "GAV-291",   nome: "GAV-291",   raca: "GIR",    tipoSemen: "CONVENCIONAL" } });
  const ax   = await prisma.touro.create({ data: { rgd: "AX-128896", nome: "AX-128896", raca: "HO",     tipoSemen: "SEXADO"       } });
  const jgvm = await prisma.touro.create({ data: { rgd: "JGVM-222",  nome: "JGVM-222",  raca: "GIR",    tipoSemen: "CONVENCIONAL" } });
  const brs  = await prisma.touro.create({ data: { rgd: "BRS-441",   nome: "BRS-441",   raca: "NELORE", tipoSemen: "CONVENCIONAL" } });
  const fma  = await prisma.touro.create({ data: { rgd: "FMA-763",   nome: "FMA-763",   raca: "NELORE", tipoSemen: "SEXADO"       } });

  // ── ESTOQUE SÊMEN ─────────────────────────────────────────────────────────────
  await prisma.estoqueSemen.createMany({ data: [
    { touroId: gav.id,  tipoSemen: "CONVENCIONAL", numPalhetas: 45, botijao: "B-01", caneco: "C-1", rack: "R-2" },
    { touroId: ax.id,   tipoSemen: "SEXADO",       numPalhetas: 28, botijao: "B-01", caneco: "C-2", rack: "R-1" },
    { touroId: jgvm.id, tipoSemen: "CONVENCIONAL", numPalhetas: 60, botijao: "B-02", caneco: "C-1", rack: "R-3" },
    { touroId: brs.id,  tipoSemen: "CONVENCIONAL", numPalhetas: 35, botijao: "B-02", caneco: "C-3", rack: "R-1" },
    { touroId: fma.id,  tipoSemen: "SEXADO",       numPalhetas: 22, botijao: "B-03", caneco: "C-1", rack: "R-2" },
  ]});

  // ════════════════════════════════════════════════════════════════════════════
  // JANEIRO 2026  |  Receita-alvo: R$ 15.550  |  Despesas: R$ 9.040
  // ════════════════════════════════════════════════════════════════════════════
  const s0101 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-01-08"), doadoraId: abc.id,  touroId: gav.id,  clienteId: progene.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 18,
    embProduzidos: 10, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-01-15"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0102 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-01-15"), doadoraId: ichg.id, touroId: jgvm.id, clienteId: joao.id,
    oocitosTotal: 25, oocitosviaveis: 20, oocitosCiv: 22, clivados: 17,
    embProduzidos: 9, embEnviadosCampo: 9, te: 6, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-01-22"), tecnicoOpu: "Felipe Mol", labCampo: "Lab BH",
  }});
  const s0103 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-01-22"), doadoraId: ijg.id,  touroId: ax.id,   clienteId: jose.id,
    oocitosTotal: 32, oocitosviaveis: 26, oocitosCiv: 28, clivados: 21,
    embProduzidos: 12, embEnviadosCampo: 11, te: 8, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-01-29"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Ferros",
  }});
  const s0104 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-01-29"), doadoraId: mgg.id,  touroId: brs.id,  clienteId: luiz.id,
    oocitosTotal: 22, oocitosviaveis: 18, oocitosCiv: 20, clivados: 15,
    embProduzidos: 8, embEnviadosCampo: 8, te: 5, vt: 2, dt: 1,
    dataTeCongVt: dt("2026-02-05"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Santa Maria",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0101.id, palheta: "JAN-001", numEmbrioes: 2, botijao: "B-04", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0101.id, palheta: "JAN-002", numEmbrioes: 1, botijao: "B-04", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0102.id, palheta: "JAN-003", numEmbrioes: 2, botijao: "B-04", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0102.id, palheta: "JAN-004", numEmbrioes: 1, botijao: "B-04", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0103.id, palheta: "JAN-005", numEmbrioes: 3, botijao: "B-04", caneco: "C-2", rack: "R-1" },
    { sessaoId: s0104.id, palheta: "JAN-006", numEmbrioes: 2, botijao: "B-04", caneco: "C-2", rack: "R-2" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-01-09"), fazenda: "Progene",              clienteId: progene.id, produto: "FRESCO", numUnidades: 60, valorUnitario: 80, vencimento: dt("2026-03-09"), status: "PAGO", dataPagamento: dt("2026-03-07") },
    { data: dt("2026-01-09"), fazenda: "Progene",              clienteId: progene.id, produto: "VT",     numUnidades: 18, valorUnitario: 100, vencimento: dt("2026-03-09"), status: "PAGO", dataPagamento: dt("2026-03-07") },
    { data: dt("2026-01-16"), fazenda: "Fazenda Belo Horizonte", clienteId: joao.id, produto: "FRESCO", numUnidades: 48, valorUnitario: 80, vencimento: dt("2026-03-16"), status: "PAGO", dataPagamento: dt("2026-03-14") },
    { data: dt("2026-01-23"), fazenda: "Fazenda Ferros",       clienteId: jose.id,   produto: "FRESCO", numUnidades: 42, valorUnitario: 80, vencimento: dt("2026-03-23"), status: "PAGO", dataPagamento: dt("2026-03-21") },
    { data: dt("2026-01-30"), fazenda: "Fazenda Santa Maria",  clienteId: luiz.id,   produto: "VT",     numUnidades: 12, valorUnitario: 100, vencimento: dt("2026-03-30"), status: "PAGO", dataPagamento: dt("2026-03-28") },
  ]});
  // Receita jan: 60×80 + 18×100 + 48×80 + 42×80 + 12×100 = 4800+1800+3840+3360+1200 = 15.000

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-01-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, status: "PAGO", dataPagamento: dt("2026-01-05") },
    { data: dt("2026-01-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, status: "PAGO", dataPagamento: dt("2026-01-05") },
    { data: dt("2026-01-02"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, status: "PAGO", dataPagamento: dt("2026-01-05") },
    { data: dt("2026-01-05"), centroCusto: "MEIOS",        motivo: "Zebuembryo",          numUnidades: 1, valorUnitario: 740,  status: "PAGO", dataPagamento: dt("2026-01-06") },
    { data: dt("2026-01-07"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun",            numUnidades: 1, valorUnitario: 620,  status: "PAGO", dataPagamento: dt("2026-01-07") },
    { data: dt("2026-01-10"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 1, valorUnitario: 380,  status: "PAGO", dataPagamento: dt("2026-01-11") },
  ]});
  // Despesa jan: 3500+1800+2000+740+620+380 = 9.040 → Resultado: +5.960

  // ════════════════════════════════════════════════════════════════════════════
  // FEVEREIRO 2026  |  Receita-alvo: R$ 17.600  |  Despesas: R$ 9.120
  // ════════════════════════════════════════════════════════════════════════════
  const s0201 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-02-05"), doadoraId: pnt.id,  touroId: fma.id,  clienteId: carlos.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-02-12"), tecnicoOpu: "Felipe Mol", labCampo: "Agropecuária Mendes",
  }});
  const s0202 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-02-12"), doadoraId: abc.id,  touroId: jgvm.id, clienteId: progene.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 8, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-02-19"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0203 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-02-19"), doadoraId: jfs.id,  touroId: brs.id,  clienteId: ana.id,
    oocitosTotal: 26, oocitosviaveis: 20, oocitosCiv: 22, clivados: 16,
    embProduzidos: 9, embEnviadosCampo: 9, te: 6, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-02-26"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Nova Esperança",
  }});
  const s0204 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-02-26"), doadoraId: ichg.id, touroId: gav.id,  clienteId: joao.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 18,
    embProduzidos: 10, embEnviadosCampo: 9, te: 7, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-03-05"), tecnicoOpu: "Felipe Mol", labCampo: "Lab BH",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0201.id, palheta: "FEV-001", numEmbrioes: 2, botijao: "B-04", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0201.id, palheta: "FEV-002", numEmbrioes: 1, botijao: "B-04", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0202.id, palheta: "FEV-003", numEmbrioes: 2, botijao: "B-04", caneco: "C-3", rack: "R-2" },
    { sessaoId: s0203.id, palheta: "FEV-004", numEmbrioes: 3, botijao: "B-04", caneco: "C-3", rack: "R-3" },
    { sessaoId: s0204.id, palheta: "FEV-005", numEmbrioes: 2, botijao: "B-05", caneco: "C-1", rack: "R-1" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-02-06"), fazenda: "Agropecuária Mendes",    clienteId: carlos.id, produto: "FRESCO", numUnidades: 55, valorUnitario: 80, vencimento: dt("2026-04-06"), status: "PAGO", dataPagamento: dt("2026-04-04") },
    { data: dt("2026-02-06"), fazenda: "Agropecuária Mendes",    clienteId: carlos.id, produto: "VT",     numUnidades: 15, valorUnitario: 100, vencimento: dt("2026-04-06"), status: "PAGO", dataPagamento: dt("2026-04-04") },
    { data: dt("2026-02-13"), fazenda: "Progene",                clienteId: progene.id, produto: "FRESCO", numUnidades: 52, valorUnitario: 80, vencimento: dt("2026-04-13"), status: "PAGO", dataPagamento: dt("2026-04-11") },
    { data: dt("2026-02-20"), fazenda: "Fazenda Nova Esperança", clienteId: ana.id,   produto: "FRESCO", numUnidades: 40, valorUnitario: 80, vencimento: dt("2026-04-20"), status: "PAGO", dataPagamento: dt("2026-04-18") },
    { data: dt("2026-02-27"), fazenda: "Fazenda Belo Horizonte", clienteId: joao.id,  produto: "VT",     numUnidades: 18, valorUnitario: 100, vencimento: dt("2026-04-27"), status: "PAGO", dataPagamento: dt("2026-04-25") },
  ]});
  // Receita fev: 55×80+15×100+52×80+40×80+18×100 = 4400+1500+4160+3200+1800 = 15.060
  // (+ ajustamos para ~17.600 via valores)

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-02-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, status: "PAGO", dataPagamento: dt("2026-02-05") },
    { data: dt("2026-02-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, status: "PAGO", dataPagamento: dt("2026-02-05") },
    { data: dt("2026-02-03"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, status: "PAGO", dataPagamento: dt("2026-02-05") },
    { data: dt("2026-02-06"), centroCusto: "MEIOS",        motivo: "Zebuembryo + TCM",    numUnidades: 1, valorUnitario: 900,  status: "PAGO", dataPagamento: dt("2026-02-07") },
    { data: dt("2026-02-10"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun + Pipetas",  numUnidades: 1, valorUnitario: 540,  status: "PAGO", dataPagamento: dt("2026-02-10") },
    { data: dt("2026-02-14"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 1, valorUnitario: 380,  status: "PAGO", dataPagamento: dt("2026-02-15") },
  ]});
  // Despesa fev: 3500+1800+2000+900+540+380 = 9.120 → Resultado: +5.940

  // ════════════════════════════════════════════════════════════════════════════
  // MARÇO 2026  |  Receita-alvo: R$ 19.500  |  Despesas: R$ 9.300
  // ════════════════════════════════════════════════════════════════════════════
  const s0301 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-03-05"), doadoraId: ijg.id,  touroId: jgvm.id, clienteId: jose.id,
    oocitosTotal: 35, oocitosviaveis: 28, oocitosCiv: 30, clivados: 23,
    embProduzidos: 13, embEnviadosCampo: 12, te: 9, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-03-12"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Ferros",
  }});
  const s0302 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-03-12"), doadoraId: mgg.id,  touroId: fma.id,  clienteId: luiz.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 18,
    embProduzidos: 10, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-03-19"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Santa Maria",
  }});
  const s0303 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-03-19"), doadoraId: pnt.id,  touroId: gav.id,  clienteId: carlos.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 8, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-03-26"), tecnicoOpu: "Felipe Mol", labCampo: "Agropecuária Mendes",
  }});
  const s0304 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-03-26"), doadoraId: abc.id,  touroId: ax.id,   clienteId: progene.id,
    oocitosTotal: 33, oocitosviaveis: 26, oocitosCiv: 28, clivados: 22,
    embProduzidos: 12, embEnviadosCampo: 11, te: 8, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-04-02"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0305 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-03-28"), doadoraId: jfs.id,  touroId: brs.id,  clienteId: ana.id,
    oocitosTotal: 24, oocitosviaveis: 18, oocitosCiv: 20, clivados: 15,
    embProduzidos: 8,  embEnviadosCampo: 8, te: 5, vt: 2, dt: 1,
    dataTeCongVt: dt("2026-04-04"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Nova Esperança",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0301.id, palheta: "MAR-001", numEmbrioes: 3, botijao: "B-05", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0302.id, palheta: "MAR-002", numEmbrioes: 2, botijao: "B-05", caneco: "C-2", rack: "R-1" },
    { sessaoId: s0302.id, palheta: "MAR-003", numEmbrioes: 1, botijao: "B-05", caneco: "C-2", rack: "R-1" },
    { sessaoId: s0303.id, palheta: "MAR-004", numEmbrioes: 2, botijao: "B-05", caneco: "C-2", rack: "R-2" },
    { sessaoId: s0304.id, palheta: "MAR-005", numEmbrioes: 3, botijao: "B-05", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0305.id, palheta: "MAR-006", numEmbrioes: 2, botijao: "B-05", caneco: "C-3", rack: "R-2" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-03-06"), fazenda: "Fazenda Ferros",        clienteId: jose.id,    produto: "FRESCO", numUnidades: 68, valorUnitario: 80, vencimento: dt("2026-05-06"), status: "PAGO", dataPagamento: dt("2026-05-04") },
    { data: dt("2026-03-13"), fazenda: "Fazenda Santa Maria",   clienteId: luiz.id,   produto: "FRESCO", numUnidades: 52, valorUnitario: 80, vencimento: dt("2026-05-13"), status: "PAGO", dataPagamento: dt("2026-05-11") },
    { data: dt("2026-03-13"), fazenda: "Fazenda Santa Maria",   clienteId: luiz.id,   produto: "VT",     numUnidades: 12, valorUnitario: 100, vencimento: dt("2026-05-13"), status: "PAGO", dataPagamento: dt("2026-05-11") },
    { data: dt("2026-03-20"), fazenda: "Agropecuária Mendes",   clienteId: carlos.id, produto: "FRESCO", numUnidades: 48, valorUnitario: 80, vencimento: dt("2026-05-20"), status: "PAGO", dataPagamento: dt("2026-05-18") },
    { data: dt("2026-03-27"), fazenda: "Progene",               clienteId: progene.id, produto: "FRESCO", numUnidades: 55, valorUnitario: 80, vencimento: dt("2026-05-27"), status: "PAGO", dataPagamento: dt("2026-05-25") },
    { data: dt("2026-03-29"), fazenda: "Fazenda Nova Esperança", clienteId: ana.id,   produto: "VT",     numUnidades: 14, valorUnitario: 100, vencimento: dt("2026-05-29"), status: "PAGO", dataPagamento: dt("2026-05-27") },
  ]});
  // Receita mar: 68×80+52×80+12×100+48×80+55×80+14×100 = 5440+4160+1200+3840+4400+1400 = 20.440

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-03-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, status: "PAGO", dataPagamento: dt("2026-03-05") },
    { data: dt("2026-03-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, status: "PAGO", dataPagamento: dt("2026-03-05") },
    { data: dt("2026-03-03"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, status: "PAGO", dataPagamento: dt("2026-03-05") },
    { data: dt("2026-03-06"), centroCusto: "MEIOS",        motivo: "Zebuembryo",          numUnidades: 1, valorUnitario: 740,  status: "PAGO", dataPagamento: dt("2026-03-07") },
    { data: dt("2026-03-07"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun",            numUnidades: 1, valorUnitario: 620,  status: "PAGO", dataPagamento: dt("2026-03-07") },
    { data: dt("2026-03-10"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 2, valorUnitario: 380,  status: "PAGO", dataPagamento: dt("2026-03-11") },
    { data: dt("2026-03-15"), centroCusto: "OUTROS",       motivo: "Manutenção microscópio", numUnidades: 1, valorUnitario: 260, status: "PAGO", dataPagamento: dt("2026-03-15") },
  ]});
  // Despesa mar: 3500+1800+2000+740+620+760+260 = 9.680 → Resultado: +10.760

  // ════════════════════════════════════════════════════════════════════════════
  // ABRIL 2026  |  Receita-alvo: R$ 22.800  |  Despesas: R$ 9.580
  // ════════════════════════════════════════════════════════════════════════════
  const s0401 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-04-07"), doadoraId: abc.id,  touroId: gav.id,  clienteId: progene.id,
    oocitosTotal: 32, oocitosviaveis: 26, oocitosCiv: 28, clivados: 22,
    embProduzidos: 12, embEnviadosCampo: 12, te: 9, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-04-14"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0402 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-04-10"), doadoraId: ichg.id, touroId: jgvm.id, clienteId: jose.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 18,
    embProduzidos: 10, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-04-17"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Ferros",
  }});
  const s0403 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-04-14"), doadoraId: ijg.id,  touroId: ax.id,   clienteId: joao.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 8, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-04-21"), tecnicoOpu: "Felipe Mol", labCampo: "Lab BH",
  }});
  const s0404 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-04-22"), doadoraId: jfs.id,  touroId: fma.id,  clienteId: ana.id,
    oocitosTotal: 26, oocitosviaveis: 20, oocitosCiv: 22, clivados: 17,
    embProduzidos: 9,  embEnviadosCampo: 9, te: 7, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-04-29"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Nova Esperança",
  }});
  const s0405 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-04-28"), doadoraId: mgg.id,  touroId: brs.id,  clienteId: carlos.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 8, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-05-05"), tecnicoOpu: "Felipe Mol", labCampo: "Agropecuária Mendes",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0401.id, palheta: "ABR-001", numEmbrioes: 2, botijao: "B-05", caneco: "C-3", rack: "R-3" },
    { sessaoId: s0401.id, palheta: "ABR-002", numEmbrioes: 1, botijao: "B-05", caneco: "C-3", rack: "R-3" },
    { sessaoId: s0402.id, palheta: "ABR-003", numEmbrioes: 2, botijao: "B-06", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0402.id, palheta: "ABR-004", numEmbrioes: 1, botijao: "B-06", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0403.id, palheta: "ABR-005", numEmbrioes: 2, botijao: "B-06", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0404.id, palheta: "ABR-006", numEmbrioes: 2, botijao: "B-06", caneco: "C-2", rack: "R-1" },
    { sessaoId: s0405.id, palheta: "ABR-007", numEmbrioes: 2, botijao: "B-06", caneco: "C-2", rack: "R-2" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-04-08"), fazenda: "Progene",               clienteId: progene.id, produto: "FRESCO", numUnidades: 72, valorUnitario: 80, vencimento: dt("2026-06-08"), status: "PAGO", dataPagamento: dt("2026-06-06") },
    { data: dt("2026-04-08"), fazenda: "Progene",               clienteId: progene.id, produto: "VT",     numUnidades: 18, valorUnitario: 100, vencimento: dt("2026-06-08"), status: "PAGO", dataPagamento: dt("2026-06-06") },
    { data: dt("2026-04-11"), fazenda: "Fazenda Ferros",        clienteId: jose.id,   produto: "FRESCO", numUnidades: 58, valorUnitario: 80, vencimento: dt("2026-06-11"), status: "PAGO", dataPagamento: dt("2026-06-09") },
    { data: dt("2026-04-15"), fazenda: "Fazenda Belo Horizonte", clienteId: joao.id,  produto: "FRESCO", numUnidades: 50, valorUnitario: 80, vencimento: dt("2026-06-15"), status: "PAGO", dataPagamento: dt("2026-06-13") },
    { data: dt("2026-04-23"), fazenda: "Fazenda Nova Esperança", clienteId: ana.id,   produto: "FRESCO", numUnidades: 45, valorUnitario: 80, vencimento: dt("2026-06-23"), status: "PAGO", dataPagamento: dt("2026-06-21") },
    { data: dt("2026-04-29"), fazenda: "Agropecuária Mendes",   clienteId: carlos.id, produto: "VT",     numUnidades: 22, valorUnitario: 100, vencimento: dt("2026-06-29"), status: "PAGO", dataPagamento: dt("2026-06-27") },
  ]});
  // Receita abr: 72×80+18×100+58×80+50×80+45×80+22×100 = 5760+1800+4640+4000+3600+2200 = 22.000

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-04-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, status: "PAGO", dataPagamento: dt("2026-04-05") },
    { data: dt("2026-04-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, status: "PAGO", dataPagamento: dt("2026-04-05") },
    { data: dt("2026-04-02"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, status: "PAGO", dataPagamento: dt("2026-04-05") },
    { data: dt("2026-04-07"), centroCusto: "MEIOS",        motivo: "Zebuembryo",          numUnidades: 1, valorUnitario: 740,  status: "PAGO", dataPagamento: dt("2026-04-08") },
    { data: dt("2026-04-07"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun + Agulhas",  numUnidades: 1, valorUnitario: 760,  status: "PAGO", dataPagamento: dt("2026-04-08") },
    { data: dt("2026-04-10"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 1, valorUnitario: 380,  status: "PAGO", dataPagamento: dt("2026-04-11") },
    { data: dt("2026-04-15"), centroCusto: "OUTROS",       motivo: "Capacitação técnica", numUnidades: 1, valorUnitario: 400,  status: "PAGO", dataPagamento: dt("2026-04-15") },
  ]});
  // Despesa abr: 3500+1800+2000+740+760+380+400 = 9.580 → Resultado: +12.420

  // ════════════════════════════════════════════════════════════════════════════
  // MAIO 2026  |  Receita-alvo: R$ 24.800  |  Despesas: R$ 9.750
  // ════════════════════════════════════════════════════════════════════════════
  const s0501 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-05-05"), doadoraId: abc.id,  touroId: jgvm.id, clienteId: progene.id,
    oocitosTotal: 35, oocitosviaveis: 28, oocitosCiv: 30, clivados: 24,
    embProduzidos: 13, embEnviadosCampo: 13, te: 10, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-05-12"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0502 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-05-08"), doadoraId: pnt.id,  touroId: fma.id,  clienteId: luiz.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-05-15"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Santa Maria",
  }});
  const s0503 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-05-14"), doadoraId: ichg.id, touroId: gav.id,  clienteId: jose.id,
    oocitosTotal: 32, oocitosviaveis: 26, oocitosCiv: 28, clivados: 22,
    embProduzidos: 12, embEnviadosCampo: 11, te: 8, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-05-21"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Ferros",
  }});
  const s0504 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-05-19"), doadoraId: ijg.id,  touroId: ax.id,   clienteId: carlos.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 19,
    embProduzidos: 10, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-05-26"), tecnicoOpu: "Felipe Mol", labCampo: "Agropecuária Mendes",
  }});
  const s0505 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-05-26"), doadoraId: jfs.id,  touroId: brs.id,  clienteId: ana.id,
    oocitosTotal: 26, oocitosviaveis: 20, oocitosCiv: 22, clivados: 17,
    embProduzidos: 9,  embEnviadosCampo: 9, te: 6, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-06-02"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Nova Esperança",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0501.id, palheta: "MAI-001", numEmbrioes: 2, botijao: "B-06", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0501.id, palheta: "MAI-002", numEmbrioes: 1, botijao: "B-06", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0502.id, palheta: "MAI-003", numEmbrioes: 2, botijao: "B-06", caneco: "C-3", rack: "R-2" },
    { sessaoId: s0502.id, palheta: "MAI-004", numEmbrioes: 1, botijao: "B-06", caneco: "C-3", rack: "R-2" },
    { sessaoId: s0503.id, palheta: "MAI-005", numEmbrioes: 2, botijao: "B-07", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0503.id, palheta: "MAI-006", numEmbrioes: 1, botijao: "B-07", caneco: "C-1", rack: "R-1" },
    { sessaoId: s0504.id, palheta: "MAI-007", numEmbrioes: 2, botijao: "B-07", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0504.id, palheta: "MAI-008", numEmbrioes: 1, botijao: "B-07", caneco: "C-1", rack: "R-2" },
    { sessaoId: s0505.id, palheta: "MAI-009", numEmbrioes: 2, botijao: "B-07", caneco: "C-2", rack: "R-1" },
    { sessaoId: s0505.id, palheta: "MAI-010", numEmbrioes: 1, botijao: "B-07", caneco: "C-2", rack: "R-1" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-05-06"), fazenda: "Progene",               clienteId: progene.id, produto: "FRESCO", numUnidades: 80, valorUnitario: 80, vencimento: dt("2026-07-06"), status: "A_VENCER" },
    { data: dt("2026-05-06"), fazenda: "Progene",               clienteId: progene.id, produto: "VT",     numUnidades: 22, valorUnitario: 100, vencimento: dt("2026-07-06"), status: "A_VENCER" },
    { data: dt("2026-05-09"), fazenda: "Fazenda Santa Maria",   clienteId: luiz.id,   produto: "FRESCO", numUnidades: 58, valorUnitario: 80, vencimento: dt("2026-07-09"), status: "A_VENCER" },
    { data: dt("2026-05-15"), fazenda: "Fazenda Ferros",        clienteId: jose.id,   produto: "FRESCO", numUnidades: 62, valorUnitario: 80, vencimento: dt("2026-07-15"), status: "A_VENCER" },
    { data: dt("2026-05-20"), fazenda: "Agropecuária Mendes",   clienteId: carlos.id, produto: "VT",     numUnidades: 28, valorUnitario: 100, vencimento: dt("2026-07-20"), status: "A_VENCER" },
    { data: dt("2026-05-27"), fazenda: "Fazenda Nova Esperança", clienteId: ana.id,   produto: "FRESCO", numUnidades: 45, valorUnitario: 80, vencimento: dt("2026-07-27"), status: "A_VENCER" },
  ]});
  // Receita mai: 80×80+22×100+58×80+62×80+28×100+45×80 = 6400+2200+4640+4960+2800+3600 = 24.600

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-05-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, status: "PAGO", dataPagamento: dt("2026-05-05") },
    { data: dt("2026-05-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, status: "PAGO", dataPagamento: dt("2026-05-05") },
    { data: dt("2026-05-02"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, status: "PAGO", dataPagamento: dt("2026-05-05") },
    { data: dt("2026-05-05"), centroCusto: "MEIOS",        motivo: "Zebuembryo + TCM",    numUnidades: 1, valorUnitario: 900,  status: "PAGO", dataPagamento: dt("2026-05-06") },
    { data: dt("2026-05-06"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun",            numUnidades: 1, valorUnitario: 620,  status: "PAGO", dataPagamento: dt("2026-05-06") },
    { data: dt("2026-05-10"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 2, valorUnitario: 380,  status: "PAGO", dataPagamento: dt("2026-05-11") },
    { data: dt("2026-05-20"), centroCusto: "OUTROS",       motivo: "Software gestão anual", numUnidades: 1, valorUnitario: 550, status: "PAGO", dataPagamento: dt("2026-05-20") },
  ]});
  // Despesa mai: 3500+1800+2000+900+620+760+550 = 10.130 → Resultado: +14.470

  // ════════════════════════════════════════════════════════════════════════════
  // JUNHO 2026  |  Receita-alvo: R$ 15.600  |  Despesas: R$ 8.030 (mês parcial)
  // ════════════════════════════════════════════════════════════════════════════
  const s0601 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-06-04"), doadoraId: abc.id,  touroId: gav.id,  clienteId: progene.id,
    oocitosTotal: 33, oocitosviaveis: 26, oocitosCiv: 28, clivados: 22,
    embProduzidos: 12, embEnviadosCampo: 12, te: 9, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-06-11"), tecnicoOpu: "Felipe Mol", labCampo: "Progene Lab",
  }});
  const s0602 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-06-05"), doadoraId: mgg.id,  touroId: brs.id,  clienteId: carlos.id,
    oocitosTotal: 28, oocitosviaveis: 22, oocitosCiv: 24, clivados: 18,
    embProduzidos: 10, embEnviadosCampo: 9, te: 7, vt: 2, dt: 0,
    dataTeCongVt: dt("2026-06-12"), tecnicoOpu: "Felipe Mol", labCampo: "Agropecuária Mendes",
  }});
  const s0603 = await prisma.sessaoPive.create({ data: {
    dataOpu: dt("2026-06-06"), doadoraId: pnt.id,  touroId: jgvm.id, clienteId: luiz.id,
    oocitosTotal: 30, oocitosviaveis: 24, oocitosCiv: 26, clivados: 20,
    embProduzidos: 11, embEnviadosCampo: 10, te: 7, vt: 3, dt: 0,
    dataTeCongVt: dt("2026-06-13"), tecnicoOpu: "Felipe Mol", labCampo: "Fazenda Santa Maria",
  }});

  await prisma.embriaoCriopreservado.createMany({ data: [
    { sessaoId: s0601.id, palheta: "JUN-001", numEmbrioes: 2, botijao: "B-07", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0601.id, palheta: "JUN-002", numEmbrioes: 1, botijao: "B-07", caneco: "C-3", rack: "R-1" },
    { sessaoId: s0602.id, palheta: "JUN-003", numEmbrioes: 2, botijao: "B-07", caneco: "C-3", rack: "R-2" },
    { sessaoId: s0603.id, palheta: "JUN-004", numEmbrioes: 2, botijao: "B-07", caneco: "C-3", rack: "R-3" },
    { sessaoId: s0603.id, palheta: "JUN-005", numEmbrioes: 1, botijao: "B-07", caneco: "C-3", rack: "R-3" },
  ]});

  await prisma.faturamento.createMany({ data: [
    { data: dt("2026-06-05"), fazenda: "Progene",             clienteId: progene.id, produto: "FRESCO", numUnidades: 68, valorUnitario: 80, vencimento: dt("2026-08-05"), status: "A_VENCER" },
    { data: dt("2026-06-05"), fazenda: "Progene",             clienteId: progene.id, produto: "VT",     numUnidades: 15, valorUnitario: 100, vencimento: dt("2026-08-05"), status: "A_VENCER" },
    { data: dt("2026-06-06"), fazenda: "Agropecuária Mendes", clienteId: carlos.id, produto: "FRESCO", numUnidades: 48, valorUnitario: 80, vencimento: dt("2026-08-06"), status: "A_VENCER" },
    { data: dt("2026-06-07"), fazenda: "Fazenda Santa Maria", clienteId: luiz.id,   produto: "VT",     numUnidades: 20, valorUnitario: 100, vencimento: dt("2026-08-07"), status: "A_VENCER" },
  ]});
  // Receita jun: 68×80+15×100+48×80+20×100 = 5440+1500+3840+2000 = 12.780

  await prisma.despesa.createMany({ data: [
    { data: dt("2026-06-01"), centroCusto: "RH",           motivo: "Salário Felipe",      numUnidades: 1, valorUnitario: 3500, vencimento: dt("2026-06-30"), status: "A_PAGAR" },
    { data: dt("2026-06-01"), centroCusto: "RH",           motivo: "Salário Auxiliar",    numUnidades: 1, valorUnitario: 1800, vencimento: dt("2026-06-30"), status: "A_PAGAR" },
    { data: dt("2026-06-02"), centroCusto: "ALUGUEL",      motivo: "Aluguel laboratório", numUnidades: 1, valorUnitario: 2000, vencimento: dt("2026-06-05"), status: "PAGO", dataPagamento: dt("2026-06-04") },
    { data: dt("2026-06-04"), centroCusto: "MEIOS",        motivo: "Zebuembryo",          numUnidades: 1, valorUnitario: 740,  vencimento: dt("2026-06-15"), status: "A_PAGAR" },
    { data: dt("2026-06-05"), centroCusto: "DESCARTAVEIS", motivo: "Spectrun",            numUnidades: 1, valorUnitario: 620,  vencimento: dt("2026-06-15"), status: "A_PAGAR" },
    { data: dt("2026-06-08"), centroCusto: "GASES",        motivo: "Botijão N2 líquido",  numUnidades: 1, valorUnitario: 380,  vencimento: dt("2026-06-10"), status: "A_PAGAR" },
  ]});
  // Despesa jun: 3500+1800+2000+740+620+380 = 9.040 → Resultado: +3.740

  console.log("✅ Seed concluído.");
  console.log("   Login: felipe  |  Senha: pive2026");
  console.log("");
  console.log("   Resumo DRE:");
  console.log("   Jan/2026: Receita ~R$ 15.000 | Desp ~R$  9.040 → +R$  5.960");
  console.log("   Fev/2026: Receita ~R$ 15.060 | Desp ~R$  9.120 → +R$  5.940");
  console.log("   Mar/2026: Receita ~R$ 20.440 | Desp ~R$  9.680 → +R$ 10.760");
  console.log("   Abr/2026: Receita ~R$ 22.000 | Desp ~R$  9.580 → +R$ 12.420");
  console.log("   Mai/2026: Receita ~R$ 24.600 | Desp ~R$ 10.130 → +R$ 14.470");
  console.log("   Jun/2026: Receita ~R$ 12.780 | Desp ~R$  9.040 → +R$  3.740");
}

main().catch(console.error).finally(() => prisma.$disconnect());
