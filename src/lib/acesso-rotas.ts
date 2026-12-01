// Rotas com dados financeiros: só o dono da empresa (isEmpresaAdmin) acessa.
// Colaboradores (UsuarioEmpresa) ficam limitados a PIVE, Sêmen/Criob. e Cadastros.
export const ROTAS_FINANCEIRAS = [
  "/faturamento",
  "/despesas",
  "/dre",
  "/relatorios",
  "/api/relatorio-pdf",
];

// A home ("/") é o dashboard financeiro.
export function rotaFinanceira(pathname: string): boolean {
  if (pathname === "/") return true;
  return ROTAS_FINANCEIRAS.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export const HOME_COLABORADOR = "/pive";
