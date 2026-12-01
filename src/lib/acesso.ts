import { getSession } from "@/lib/session";

/** Use no início de server actions financeiras. Lança erro se não for o dono. */
export async function exigirAcessoFinanceiro() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.isEmpresaAdmin) {
    throw new Error("Acesso restrito ao administrador da empresa.");
  }
  return session;
}
