import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { UsuariosClient } from "./usuarios-client";

export default async function UsuariosPage() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) redirect("/login");
  if (!session.isEmpresaAdmin) redirect("/");

  const usuarios = await prisma.usuarioEmpresa.findMany({
    where:   { empresaId: session.empresaId },
    orderBy: { criadoEm: "desc" },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-lg bg-blue-700/20">
          <span className="text-blue-400 text-lg">👥</span>
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Usuários / Colaboradores</h1>
          <p className="text-sm text-slate-500">Gerencie quem acessa o sistema pela sua empresa</p>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
        <strong>Colaboradores</strong> acessam apenas PIVE, Sêmen/Criobanco, Cadastros e Relatórios (sem valores financeiros). <strong>Dashboard, Faturamento, Despesas e DRE</strong> são restritos ao administrador, e editar/excluir requer a senha dele.
      </div>

      <UsuariosClient usuarios={usuarios} />
    </div>
  );
}
