import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  isLoggedIn: boolean;
  empresaId?:      number;
  empresaNome?:    string;
  logoPath?:       string;
  isAdmin?:        boolean; // admin do sistema (gerencia todas as empresas)
  isEmpresaAdmin?: boolean; // dono/admin da empresa — pode editar e excluir
  usuarioId?:      number;  // id do UsuarioEmpresa colaborador (se não for o dono)
  usuarioNome?:    string;
  adminLiberadoAte?: number; // timestamp (ms) até quando a senha do admin fica "lembrada"
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET ?? "pive-gestao-segredo-local-minimo-32-chars!!",
  cookieName: "pive_session",
  cookieOptions: {
    secure:   process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge:   60 * 60 * 24 * 30,
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
