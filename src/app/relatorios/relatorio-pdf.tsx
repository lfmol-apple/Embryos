import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";
import { formatDate } from "@/lib/format";

const st = StyleSheet.create({
  page:     { fontSize: 8, fontFamily: "Helvetica", paddingHorizontal: 22, paddingTop: 20, paddingBottom: 30, backgroundColor: "#ffffff" },
  header:   { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, borderBottomWidth: 1, borderBottomColor: "#166534", paddingBottom: 8 },
  logo:     { width: 72, height: 24, objectFit: "contain" },
  hRight:   { alignItems: "flex-end" },
  h1:       { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#166534" },
  h2:       { fontSize: 8.5, color: "#374151", marginTop: 2 },
  periodo:  { fontSize: 7, color: "#9ca3af", marginTop: 1 },
  kpiRow:   { flexDirection: "row", marginBottom: 8 },
  kpiBox:   { flex: 1, borderWidth: 1, borderColor: "#dbeafe", borderRadius: 4, paddingHorizontal: 7, paddingVertical: 5, backgroundColor: "#eff6ff" },
  kpiLabel: { fontSize: 6, color: "#6b7280" },
  kpiVal:   { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#1d4ed8", marginTop: 2 },
  table:    { borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 3 },
  thead:    { flexDirection: "row", backgroundColor: "#f1f5f9", borderBottomWidth: 1.5, borderBottomColor: "#cbd5e1" },
  tr:       { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#f1f5f9" },
  trAlt:    { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#f1f5f9", backgroundColor: "#fafafa" },
  trTotal:  { flexDirection: "row", backgroundColor: "#f0fdf4", borderTopWidth: 1.5, borderTopColor: "#166534" },
  th:       { paddingVertical: 4, paddingHorizontal: 4, fontSize: 6.5, fontFamily: "Helvetica-Bold", color: "#374151" },
  thR:      { paddingVertical: 4, paddingHorizontal: 4, fontSize: 6.5, fontFamily: "Helvetica-Bold", color: "#374151", textAlign: "right" },
  td:       { paddingVertical: 3, paddingHorizontal: 4, fontSize: 7, color: "#1f2937" },
  tdR:      { paddingVertical: 3, paddingHorizontal: 4, fontSize: 7, color: "#1f2937", textAlign: "right" },
  tdSub:    { fontSize: 5.5, color: "#9ca3af", marginTop: 0.5 },
  tdGreen:  { paddingVertical: 3, paddingHorizontal: 4, fontSize: 7, fontFamily: "Helvetica-Bold", color: "#166534", textAlign: "right" },
  footer:   { position: "absolute", bottom: 14, left: 22, right: 22, flexDirection: "row", justifyContent: "space-between" },
  ftxt:     { fontSize: 6, color: "#9ca3af" },
});

type SessaoPDF = {
  id:              number;
  dataOpu:         Date | string;
  oocitosviaveis:  number;
  oocitosCiv:      number;
  clivados:        number;
  previa:          number;
  embProduzidos:   number;
  te:              number;
  vt:              number;
  dt:              number;
  doadora: { nome: string; rgd: string };
  touro:   { nome: string; rgd: string };
  cliente: { nome: string; fazenda: string | null };
};

type Props = {
  titulo:       string;
  sessoes:      SessaoPDF[];
  tipo:         string;
  modo:         string;
  dataInicio?:  string;
  dataFim?:     string;
  logoBase64?:  string | null;
};

function pct(a: number, b: number) {
  return b > 0 ? `${((a / b) * 100).toFixed(0)}%` : "—";
}

export function RelatorioPDF({ titulo, sessoes, tipo, modo, dataInicio, dataFim, logoBase64 }: Props) {
  const isPrevia   = modo === "previa";
  const isClivagem = modo === "clivagem";

  const totalCiv      = sessoes.reduce((a, x) => a + x.oocitosCiv, 0);
  const totalViaveis  = sessoes.reduce((a, x) => a + x.oocitosviaveis, 0);
  const totalClivados = sessoes.reduce((a, x) => a + x.clivados, 0);
  const totalPrevia   = sessoes.reduce((a, x) => a + x.previa, 0);
  const totalProd     = sessoes.reduce((a, x) => a + x.embProduzidos, 0);
  const totalTE       = sessoes.reduce((a, x) => a + x.te, 0);
  const totalVT       = sessoes.reduce((a, x) => a + x.vt, 0);
  const totalDT       = sessoes.reduce((a, x) => a + x.dt, 0);
  const totalFat      = totalTE + totalVT + totalDT;

  const kpis = isClivagem
    ? [
        { label: "Sessões",   val: String(sessoes.length) },
        { label: "Viáveis",   val: String(totalViaveis) },
        { label: "Clivados",  val: String(totalClivados) },
        { label: "% Cliv.",   val: pct(totalClivados, totalViaveis) },
      ]
    : isPrevia
    ? [
        { label: "Sessões",  val: String(sessoes.length) },
        { label: "Viáveis",  val: String(totalViaveis) },
        { label: "Prévia",   val: String(totalPrevia) },
        { label: "% Prévia", val: pct(totalPrevia, totalViaveis) },
      ]
    : [
        { label: "Sessões",    val: String(sessoes.length) },
        { label: "Produzidos", val: String(totalProd) },
        { label: "Faturáveis", val: String(totalFat) },
        { label: "% Produção", val: pct(totalProd, totalViaveis) },
      ];

  const periodoStr =
    dataInicio || dataFim
      ? `Período: ${dataInicio ? formatDate(new Date(dataInicio + "T12:00:00Z")) : "—"} a ${dataFim ? formatDate(new Date(dataFim + "T12:00:00Z")) : "—"}`
      : `${sessoes.length} sessão${sessoes.length !== 1 ? "ões" : ""}`;

  const mostrarDoadora = tipo !== "doadora";
  const mostrarTouro   = tipo !== "touro";
  const mostrarCliente = tipo !== "cliente" && tipo !== "tecnicoopu" && tipo !== "labcampo";

  const W = {
    data:    55,
    doadora: 88,
    touro:   88,
    cliente: 68,
    viaveis: 40,
    civ:     30,
    cliv:    30,
    pctCliv: 34,
    previa:  30,
    pctPrev: 34,
    prod:    34,
    te:      26,
    vt:      26,
    dt:      26,
    pctProd: 34,
  };

  const genDate = new Date().toLocaleDateString("pt-BR");

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={st.page}>
        {/* Cabeçalho */}
        <View style={st.header}>
          <View>
            {logoBase64 && <Image src={logoBase64} style={st.logo} />}
          </View>
          <View style={st.hRight}>
            <Text style={st.h1}>Relatório de Performance</Text>
            <Text style={st.h2}>{titulo}</Text>
            <Text style={st.periodo}>{periodoStr}</Text>
          </View>
        </View>

        {/* KPIs */}
        <View style={st.kpiRow}>
          {kpis.map((k, i) => (
            <View key={k.label} style={{ ...st.kpiBox, marginRight: i < kpis.length - 1 ? 5 : 0 }}>
              <Text style={st.kpiLabel}>{k.label}</Text>
              <Text style={st.kpiVal}>{k.val}</Text>
            </View>
          ))}
        </View>

        {/* Tabela */}
        <View style={st.table}>
          {/* Cabeçalho */}
          <View style={st.thead}>
            <Text style={{ ...st.th, width: W.data }}>Data OPU</Text>
            {mostrarDoadora && <Text style={{ ...st.th, width: W.doadora }}>Doadora</Text>}
            {mostrarTouro   && <Text style={{ ...st.th, width: W.touro   }}>Touro</Text>}
            {mostrarCliente && <Text style={{ ...st.th, width: W.cliente }}>Cliente</Text>}
            <Text style={{ ...st.thR, width: W.viaveis }}>Viáveis</Text>
            <Text style={{ ...st.thR, width: W.civ     }}>CIV</Text>
            <Text style={{ ...st.thR, width: W.cliv    }}>Cliv.</Text>
            <Text style={{ ...st.thR, width: W.pctCliv }}>%Cliv.</Text>
            {isPrevia   && <Text style={{ ...st.thR, width: W.previa  }}>Prévia</Text>}
            {isPrevia   && <Text style={{ ...st.thR, width: W.pctPrev }}>%Prev.</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.thR, width: W.prod    }}>Prod.</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.thR, width: W.te      }}>TE</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.thR, width: W.vt      }}>VT</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.thR, width: W.dt      }}>DT</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.thR, width: W.pctProd }}>%Prod.</Text>}
          </View>

          {/* Linhas */}
          {sessoes.map((sess, i) => (
            <View key={sess.id} style={i % 2 === 0 ? st.tr : st.trAlt}>
              <Text style={{ ...st.td, width: W.data }}>{formatDate(sess.dataOpu)}</Text>
              {mostrarDoadora && (
                <View style={{ width: W.doadora, paddingVertical: 3, paddingHorizontal: 4 }}>
                  <Text style={{ fontSize: 7, color: "#1f2937" }}>{sess.doadora.nome}</Text>
                  {sess.doadora.rgd ? <Text style={st.tdSub}>{sess.doadora.rgd}</Text> : null}
                </View>
              )}
              {mostrarTouro && (
                <View style={{ width: W.touro, paddingVertical: 3, paddingHorizontal: 4 }}>
                  <Text style={{ fontSize: 7, color: "#1f2937" }}>{sess.touro.nome}</Text>
                  {sess.touro.rgd ? <Text style={st.tdSub}>{sess.touro.rgd}</Text> : null}
                </View>
              )}
              {mostrarCliente && (
                <View style={{ width: W.cliente, paddingVertical: 3, paddingHorizontal: 4 }}>
                  <Text style={{ fontSize: 7, color: "#1f2937" }}>{sess.cliente.nome}</Text>
                  {sess.cliente.fazenda ? <Text style={st.tdSub}>{sess.cliente.fazenda}</Text> : null}
                </View>
              )}
              <Text style={{ ...st.tdR, width: W.viaveis }}>{sess.oocitosviaveis}</Text>
              <Text style={{ ...st.tdR, width: W.civ     }}>{sess.oocitosCiv}</Text>
              <Text style={{ ...st.tdR, width: W.cliv    }}>{sess.clivados}</Text>
              <Text style={{ ...st.tdR, width: W.pctCliv }}>{pct(sess.clivados, sess.oocitosviaveis)}</Text>
              {isPrevia   && <Text style={{ ...st.tdR, width: W.previa  }}>{sess.previa}</Text>}
              {isPrevia   && <Text style={{ ...st.tdR, width: W.pctPrev }}>{pct(sess.previa, sess.oocitosviaveis)}</Text>}
              {!isClivagem && !isPrevia && <Text style={{ ...st.tdR,    width: W.prod    }}>{sess.embProduzidos}</Text>}
              {!isClivagem && !isPrevia && <Text style={{ ...st.tdR,    width: W.te      }}>{sess.te}</Text>}
              {!isClivagem && !isPrevia && <Text style={{ ...st.tdR,    width: W.vt      }}>{sess.vt}</Text>}
              {!isClivagem && !isPrevia && <Text style={{ ...st.tdR,    width: W.dt      }}>{sess.dt}</Text>}
              {!isClivagem && !isPrevia && <Text style={{ ...st.tdGreen, width: W.pctProd }}>{pct(sess.embProduzidos, sess.oocitosviaveis)}</Text>}
            </View>
          ))}

          {/* Totais */}
          <View style={st.trTotal}>
            <Text style={{ ...st.td, width: W.data, fontFamily: "Helvetica-Bold", color: "#166534" }}>
              TOTAL ({sessoes.length})
            </Text>
            {mostrarDoadora && <View style={{ width: W.doadora }} />}
            {mostrarTouro   && <View style={{ width: W.touro   }} />}
            {mostrarCliente && <View style={{ width: W.cliente }} />}
            <Text style={{ ...st.tdR, width: W.viaveis, fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalViaveis}</Text>
            <Text style={{ ...st.tdR, width: W.civ,     fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalCiv}</Text>
            <Text style={{ ...st.tdR, width: W.cliv,    fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalClivados}</Text>
            <Text style={{ ...st.tdR, width: W.pctCliv, fontFamily: "Helvetica-Bold", color: "#166534" }}>{pct(totalClivados, totalViaveis)}</Text>
            {isPrevia   && <Text style={{ ...st.tdR, width: W.previa,  fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalPrevia}</Text>}
            {isPrevia   && <Text style={{ ...st.tdR, width: W.pctPrev, fontFamily: "Helvetica-Bold", color: "#166534" }}>{pct(totalPrevia, totalViaveis)}</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.tdR, width: W.prod,    fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalProd}</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.tdR, width: W.te,      fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalTE}</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.tdR, width: W.vt,      fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalVT}</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.tdR, width: W.dt,      fontFamily: "Helvetica-Bold", color: "#166534" }}>{totalDT}</Text>}
            {!isClivagem && !isPrevia && <Text style={{ ...st.tdR, width: W.pctProd, fontFamily: "Helvetica-Bold", color: "#166534" }}>{pct(totalProd, totalViaveis)}</Text>}
          </View>
        </View>

        {/* Rodapé */}
        <View style={st.footer} fixed>
          <Text style={st.ftxt}>Progene Reprodução Bovina</Text>
          <Text style={st.ftxt}>Gerado em {genDate}</Text>
        </View>
      </Page>
    </Document>
  );
}
