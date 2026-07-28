import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { PerfilForm } from "./perfil-form";
import { Building2 } from "lucide-react";

export default async function PerfilPage() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.empresaId) redirect("/login");

  const empresa = await prisma.empresa.findUnique({
    where: { id: session.empresaId },
  });

  if (!empresa) redirect("/login");

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-lg bg-green-700/20">
          <Building2 size={20} className="text-green-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Minha Empresa</h1>
          <p className="text-sm text-slate-500">Dados cadastrais e configurações</p>
        </div>
      </div>

      <PerfilForm empresa={empresa} />
    </div>
  );
}
