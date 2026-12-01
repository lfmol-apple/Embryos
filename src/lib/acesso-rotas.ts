// Colaboradores (UsuarioEmpresa) só acessam as áreas listadas aqui.
// Tudo o mais (dashboard, faturamento, despesas, DRE, minha empresa, usuários...) é só do dono.
export const ROTAS_COLABORADOR = [
  "/pive",
  "/semen",
  "/cadastros",
  "/relatorios",
  "/api/relatorio-pdf",
  "/api/fechamento-pdf",
  "/api/verificar-senha-admin", // senha do admin para editar/excluir
];

export function colaboradorPode(pathname: string): boolean {
  return ROTAS_COLABORADOR.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export const HOME_COLABORADOR = "/pive";
