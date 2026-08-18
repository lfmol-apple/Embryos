import {
  Document, Page, Text, View, StyleSheet, Image,
} from "@react-pdf/renderer";

const cor = {
  verde:       "#1a5c1a",
  verdeClaro:  "#e8f5e9",
  verdeBorda:  "#4caf50",
  cinza:       "#666666",
  cinzaClaro:  "#f5f5f5",
  preto:       "#111111",
  branco:      "#ffffff",
};

const s = StyleSheet.create({
  page:         { padding: 28, fontSize: 8, fontFamily: "Helvetica", color: cor.preto },

  // Header com logo
  header:       { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  logo:         { width: 70, height: 35, objectFit: "contain" },
  titulo:       { flex: 1, fontSize: 13, fontFamily: "Helvetica-Bold", textAlign: "center", color: cor.verde },

  cabecalho:    { flexDirection: "row", justifyContent: "space-between", marginBottom: 12, borderBottom: `1px solid ${cor.verdeBorda}`, paddingBottom: 8 },
  cabLinha:     { marginBottom: 3 },
  cabLabel:     { fontSize: 6.5, color: cor.cinza, textTransform: "uppercase", marginBottom: 1 },
  cabValor:     { fontSize: 8.5, fontFamily: "Helvetica-Bold" },

  // Tabela principal
  tabela:       { marginBottom: 16 },
  th:           { flexDirection: "row", backgroundColor: cor.verde, padding: "4 3" },
  thCell:       { color: cor.branco, fontFamily: "Helvetica-Bold", fontSize: 7 },
  tr:           { flexDirection: "row", borderBottom: `0.5px solid #e0e0e0`, padding: "3 3" },
  trAlt:        { flexDirection: "row", borderBottom: `0.5px solid #e0e0e0`, padding: "3 3", backgroundColor: cor.cinzaClaro },
  trTotal:      { flexDirection: "row", borderTop: `1.5px solid ${cor.verdeBorda}`, padding: "4 3", backgroundColor: cor.verdeClaro },
  trPerc:       { flexDirection: "row", padding: "2 3", backgroundColor: cor.verdeClaro },
  tdTotal:      { fontFamily: "Helvetica-Bold", color: cor.verde },
  tdPerc:       { color: cor.verde, fontSize: 7 },

  // Colunas da tabela principal
  cNum:         { width: "4%",  textAlign: "center" },
  cDoadora:     { width: "11%" },
  cTouro:       { width: "9%"  },
  cRgdTouro:    { width: "8%"  },
  cViaveis:     { width: "7%",  textAlign: "right" },
  cTotal:       { width: "7%",  textAlign: "right" },
  cCliv:        { width: "6%",  textAlign: "right" },
  cPctCliv:     { width: "6%",  textAlign: "right" },
  cPrevia:      { width: "6%",  textAlign: "right" },
  cPctPrevia:   { width: "6%",  textAlign: "right" },
  cProd:        { width: "6%",  textAlign: "right" },
  cEnv:         { width: "7%",  textAlign: "right" },
  cTE:          { width: "6%",  textAlign: "right" },
  cVT:          { width: "6%",  textAlign: "right" },
  cDT:          { width: "6%",  textAlign: "right" },
  cAprov:       { width: "8%",  textAlign: "right" },

  // Tabela por touro
  secaoTitulo:  { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: cor.verde, marginBottom: 6, borderBottom: `0.5px solid ${cor.verdeBorda}`, paddingBottom: 3 },
  thTouro:      { flexDirection: "row", backgroundColor: cor.verde, padding: "4 3" },
  trTouro:      { flexDirection: "row", borderBottom: `0.5px solid #e0e0e0`, padding: "3 3" },
  trTouroAlt:   { flexDirection: "row", borderBottom: `0.5px solid #e0e0e0`, padding: "3 3", backgroundColor: cor.cinzaClaro },
  trTouroTotal: { flexDirection: "row", borderTop: `1.5px solid ${cor.verdeBorda}`, padding: "4 3", backgroundColor: cor.verdeClaro },
  tNome:        { width: "20%" },
  tViaveis:     { width: "9%",  textAlign: "right" },
  tCiv:         { width: "8%",  textAlign: "right" },
  tCliv:        { width: "8%",  textAlign: "right" },
  tPctCliv:     { width: "7%",  textAlign: "right" },
  tProd:        { width: "9%",  textAlign: "right" },
  tTE:          { width: "9%",  textAlign: "right" },
  tVT:          { width: "9%",  textAlign: "right" },
  tDT:          { width: "9%",  textAlign: "right" },
  tPerc:        { width: "12%", textAlign: "right" },

  rodape:       { position: "absolute", bottom: 20, left: 28, right: 28, flexDirection: "row", justifyContent: "space-between", color: cor.cinza, fontSize: 7, borderTop: `0.5px solid #ccc`, paddingTop: 4 },
});

type Sessao = {
  id: number;
  doadora: { nome: string; raca: string };
  touro: { nome: string; raca: string; rgd: string };
  oocitosviaveis: number;
  oocitosCiv: number;
  clivados: number;
  previa: number;
  embProduzidos: number;
  embEnviadosCampo: number;
  te: number;
  vt: number;
  dt: number;
};

type Cliente = { nome: string; fazenda?: string | null };

interface Props {
  sessoes: Sessao[];
  cliente: Cliente;
  dataOpu: string;
  dataTeCongVt?: string | null;
  tecnicoOpu?: string | null;
  labCampo?: string | null;
  logoBase64?: string | null;
  modo?: string;
}

function fmt(n: number) { return String(n); }
function pct(a: number, b: number) { return b > 0 ? `${((a / b) * 100).toFixed(0)}%` : "—"; }

export function FichaPDF({ sessoes, cliente, dataOpu, dataTeCongVt, tecnicoOpu, labCampo, logoBase64, modo }: Props) {
  const isPrevia = modo === "previa";
  const totViaveis  = sessoes.reduce((s, x) => s + x.oocitosviaveis, 0);
  const totCiv      = sessoes.reduce((s, x) => s + x.oocitosCiv, 0);
  const totCliv     = sessoes.reduce((s, x) => s + x.clivados, 0);
  const totPrevia   = sessoes.reduce((s, x) => s + x.previa, 0);
  const totProd     = sessoes.reduce((s, x) => s + x.embProduzidos, 0);
  const totEnv      = sessoes.reduce((s, x) => s + x.embEnviadosCampo, 0);
  const totTE       = sessoes.reduce((s, x) => s + x.te, 0);
  const totVT       = sessoes.reduce((s, x) => s + x.vt, 0);
  const totDT       = sessoes.reduce((s, x) => s + x.dt, 0);

  // Resumo por touro
  const touroMap: Record<string, { nome: string; viaveis: number; civ: number; cliv: number; previa: number; prod: number; te: number; vt: number; dt: number }> = {};
  for (const s of sessoes) {
    const k = s.touro.nome;
    if (!touroMap[k]) touroMap[k] = { nome: k, viaveis: 0, civ: 0, cliv: 0, previa: 0, prod: 0, te: 0, vt: 0, dt: 0 };
    touroMap[k].viaveis += s.oocitosviaveis;
    touroMap[k].civ     += s.oocitosCiv;
    touroMap[k].cliv    += s.clivados;
    touroMap[k].previa  += s.previa;
    touroMap[k].prod    += s.embProduzidos;
    touroMap[k].te      += s.te;
    touroMap[k].vt      += s.vt;
    touroMap[k].dt      += s.dt;
  }
  const touros = Object.values(touroMap);

  return (
    <Document title={`Relatório de Produção In Vitro de Embriões — ${cliente.nome} — ${dataOpu}`}>
      <Page size="A4" orientation="landscape" style={s.page}>

        {/* Header com logo */}
        <View style={s.header}>
          {logoBase64 && <Image src={logoBase64} style={s.logo} />}
          <Text style={s.titulo}>Relatório de Produção In Vitro de Embriões</Text>
          <View style={{ width: 70 }} />
        </View>

        {/* Cabeçalho */}
        <View style={s.cabecalho}>
          <View>
            <View style={s.cabLinha}>
              <Text style={s.cabLabel}>Cliente / Fazenda</Text>
              <Text style={s.cabValor}>{cliente.nome}{cliente.fazenda ? ` — ${cliente.fazenda}` : ""}</Text>
            </View>
            <View style={s.cabLinha}>
              <Text style={s.cabLabel}>Data OPU</Text>
              <Text style={s.cabValor}>{dataOpu}</Text>
            </View>
            {dataTeCongVt && (
              <View style={s.cabLinha}>
                <Text style={s.cabLabel}>Data TE / Cong. / VT</Text>
                <Text style={s.cabValor}>{dataTeCongVt}</Text>
              </View>
            )}
          </View>
          <View>
            {tecnicoOpu && (
              <View style={s.cabLinha}>
                <Text style={s.cabLabel}>Técnico OPU</Text>
                <Text style={s.cabValor}>{tecnicoOpu}</Text>
              </View>
            )}
            {labCampo && (
              <View style={s.cabLinha}>
                <Text style={s.cabLabel}>LAB. CAMPO</Text>
                <Text style={s.cabValor}>{labCampo}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Tabela */}
        <View style={s.tabela}>
          <View style={s.th}>
            <Text style={[s.thCell, s.cNum]}>#</Text>
            <Text style={[s.thCell, s.cDoadora]}>Doadora / RGD</Text>
            <Text style={[s.thCell, s.cTouro]}>Touro</Text>
            <Text style={[s.thCell, s.cRgdTouro]}>RGD Touro</Text>
            <Text style={[s.thCell, s.cViaveis]}>Viáveis</Text>
            <Text style={[s.thCell, s.cTotal]}>CIV</Text>
            <Text style={[s.thCell, s.cCliv]}>Cliv.</Text>
            <Text style={[s.thCell, s.cPctCliv]}>% Cliv</Text>
            {isPrevia && <Text style={[s.thCell, s.cPrevia]}>Prévia</Text>}
            {isPrevia && <Text style={[s.thCell, s.cPctPrevia]}>% Prev</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cProd]}>Prod.</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cEnv]}>Env.</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cTE]}>TE</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cVT]}>VT</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cDT]}>DT</Text>}
            {!isPrevia && <Text style={[s.thCell, s.cAprov]}>% Prod.</Text>}
          </View>

          {sessoes.map((ss, i) => {
            const row   = i % 2 === 0 ? s.tr : s.trAlt;
            return (
              <View key={ss.id} style={row}>
                <Text style={[s.cNum]}>{i + 1}</Text>
                <Text style={[s.cDoadora]}>{ss.doadora.nome}</Text>
                <Text style={[s.cTouro]}>{ss.touro.nome}</Text>
                <Text style={[s.cRgdTouro]}>{ss.touro.rgd}</Text>
                <Text style={[s.cViaveis]}>{fmt(ss.oocitosviaveis)}</Text>
                <Text style={[s.cTotal]}>{fmt(ss.oocitosCiv)}</Text>
                <Text style={[s.cCliv]}>{fmt(ss.clivados)}</Text>
                <Text style={[s.cPctCliv]}>{pct(ss.clivados, ss.oocitosviaveis)}</Text>
                {isPrevia && <Text style={[s.cPrevia]}>{fmt(ss.previa)}</Text>}
                {isPrevia && <Text style={[s.cPctPrevia]}>{pct(ss.previa, ss.oocitosviaveis)}</Text>}
                {!isPrevia && <Text style={[s.cProd]}>{fmt(ss.embProduzidos)}</Text>}
                {!isPrevia && <Text style={[s.cEnv]}>{fmt(ss.embEnviadosCampo)}</Text>}
                {!isPrevia && <Text style={[s.cTE]}>{fmt(ss.te)}</Text>}
                {!isPrevia && <Text style={[s.cVT]}>{fmt(ss.vt)}</Text>}
                {!isPrevia && <Text style={[s.cDT]}>{fmt(ss.dt)}</Text>}
                {!isPrevia && <Text style={[s.cAprov]}>{pct(ss.embProduzidos, ss.oocitosviaveis)}</Text>}
              </View>
            );
          })}

          {/* Totais */}
          <View style={s.trTotal}>
            <Text style={[s.cNum, s.tdTotal]} />
            <Text style={[s.cDoadora,   s.tdTotal]}>TOTAL ({sessoes.length})</Text>
            <Text style={[s.cTouro]} />
            <Text style={[s.cRgdTouro]} />
            <Text style={[s.cViaveis,   s.tdTotal]}>{fmt(totViaveis)}</Text>
            <Text style={[s.cTotal,     s.tdTotal]}>{fmt(totCiv)}</Text>
            <Text style={[s.cCliv,      s.tdTotal]}>{fmt(totCliv)}</Text>
            <Text style={[s.cPctCliv,   s.tdTotal]}>{pct(totCliv, totViaveis)}</Text>
            {isPrevia && <Text style={[s.cPrevia,    s.tdTotal]}>{fmt(totPrevia)}</Text>}
            {isPrevia && <Text style={[s.cPctPrevia, s.tdTotal]}>{pct(totPrevia, totViaveis)}</Text>}
            {!isPrevia && <Text style={[s.cProd,      s.tdTotal]}>{fmt(totProd)}</Text>}
            {!isPrevia && <Text style={[s.cEnv,       s.tdTotal]}>{fmt(totEnv)}</Text>}
            {!isPrevia && <Text style={[s.cTE,        s.tdTotal]}>{fmt(totTE)}</Text>}
            {!isPrevia && <Text style={[s.cVT,        s.tdTotal]}>{fmt(totVT)}</Text>}
            {!isPrevia && <Text style={[s.cDT,        s.tdTotal]}>{fmt(totDT)}</Text>}
            {!isPrevia && <Text style={[s.cAprov,     s.tdTotal]}>{pct(totProd, totViaveis)}</Text>}
          </View>
        </View>

        {/* Resumo por Touro — conteúdo varia conforme o modo */}
        <Text style={s.secaoTitulo}>{isPrevia ? "Prévia por Touro" : "Produção por Touro"}</Text>
        <View>
          {isPrevia ? (
            /* Modo prévia: Touro | Viáveis | CIV | Clivados | % Cliv | Prévia | % Prévia */
            <>
              <View style={s.thTouro}>
                <Text style={[s.thCell, { width: "28%" }]}>Touro</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>Oóc. Viáveis</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>Oóc. CIV</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>Clivados</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>% Cliv.</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>Prévia</Text>
                <Text style={[s.thCell, { width: "12%", textAlign: "right" }]}>% Prévia</Text>
              </View>
              {touros.map((t, i) => (
                <View key={t.nome} style={i % 2 === 0 ? s.trTouro : s.trTouroAlt}>
                  <Text style={[{ width: "28%", fontFamily: "Helvetica-Bold" }]}>{t.nome}</Text>
                  <Text style={{ width: "12%", textAlign: "right" }}>{fmt(t.viaveis)}</Text>
                  <Text style={{ width: "12%", textAlign: "right" }}>{fmt(t.civ)}</Text>
                  <Text style={{ width: "12%", textAlign: "right" }}>{fmt(t.cliv)}</Text>
                  <Text style={{ width: "12%", textAlign: "right" }}>{pct(t.cliv, t.viaveis)}</Text>
                  <Text style={{ width: "12%", textAlign: "right" }}>{fmt(t.previa)}</Text>
                  <Text style={{ width: "12%", textAlign: "right", color: cor.verde }}>{pct(t.previa, t.viaveis)}</Text>
                </View>
              ))}
              <View style={s.trTouroTotal}>
                <Text style={[{ width: "28%" }, s.tdTotal]}>TOTAL</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{fmt(totViaveis)}</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{fmt(totCiv)}</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{fmt(totCliv)}</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{pct(totCliv, totViaveis)}</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{fmt(totPrevia)}</Text>
                <Text style={[{ width: "12%", textAlign: "right" }, s.tdTotal]}>{pct(totPrevia, totViaveis)}</Text>
              </View>
            </>
          ) : (
            /* Modo produção: Touro | Viáveis | CIV | Clivados | % Cliv | Produção | TE | VT | DT | % Prod */
            <>
              <View style={s.thTouro}>
                <Text style={[s.thCell, s.tNome]}>Touro</Text>
                <Text style={[s.thCell, s.tViaveis]}>Oóc. Viáveis</Text>
                <Text style={[s.thCell, s.tCiv]}>Oóc. CIV</Text>
                <Text style={[s.thCell, s.tCliv]}>Clivados</Text>
                <Text style={[s.thCell, s.tPctCliv]}>% Cliv.</Text>
                <Text style={[s.thCell, s.tProd]}>Produção</Text>
                <Text style={[s.thCell, s.tTE]}>TE</Text>
                <Text style={[s.thCell, s.tVT]}>VT</Text>
                <Text style={[s.thCell, s.tDT]}>DT</Text>
                <Text style={[s.thCell, s.tPerc]}>% Prod.</Text>
              </View>
              {touros.map((t, i) => (
                <View key={t.nome} style={i % 2 === 0 ? s.trTouro : s.trTouroAlt}>
                  <Text style={[s.tNome, { fontFamily: "Helvetica-Bold" }]}>{t.nome}</Text>
                  <Text style={s.tViaveis}>{fmt(t.viaveis)}</Text>
                  <Text style={s.tCiv}>{fmt(t.civ)}</Text>
                  <Text style={s.tCliv}>{fmt(t.cliv)}</Text>
                  <Text style={s.tPctCliv}>{pct(t.cliv, t.viaveis)}</Text>
                  <Text style={s.tProd}>{fmt(t.prod)}</Text>
                  <Text style={s.tTE}>{fmt(t.te)}</Text>
                  <Text style={s.tVT}>{fmt(t.vt)}</Text>
                  <Text style={s.tDT}>{fmt(t.dt)}</Text>
                  <Text style={[s.tPerc, { color: cor.verde }]}>{pct(t.prod, t.viaveis)}</Text>
                </View>
              ))}
              <View style={s.trTouroTotal}>
                <Text style={[s.tNome, s.tdTotal]}>TOTAL</Text>
                <Text style={[s.tViaveis, s.tdTotal]}>{fmt(totViaveis)}</Text>
                <Text style={[s.tCiv,     s.tdTotal]}>{fmt(totCiv)}</Text>
                <Text style={[s.tCliv,    s.tdTotal]}>{fmt(totCliv)}</Text>
                <Text style={[s.tPctCliv, s.tdTotal]}>{pct(totCliv, totViaveis)}</Text>
                <Text style={[s.tProd,    s.tdTotal]}>{fmt(totProd)}</Text>
                <Text style={[s.tTE,      s.tdTotal]}>{fmt(totTE)}</Text>
                <Text style={[s.tVT,      s.tdTotal]}>{fmt(totVT)}</Text>
                <Text style={[s.tDT,      s.tdTotal]}>{fmt(totDT)}</Text>
                <Text style={[s.tPerc,    s.tdTotal]}>{pct(totProd, totViaveis)}</Text>
              </View>
            </>
          )}
        </View>

        {/* Rodapé */}
        <View style={s.rodape} fixed>
          <Text>Progene Reprodução Bovina</Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
