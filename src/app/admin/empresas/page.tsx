import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BotoesEmpresa } from "./botoes-empresa";
import { NovaEmpresaForm } from "./nova-empresa-form";

export default async function AdminEmpresasPage() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.isAdmin) redirect("/");

  const empresas = await prisma.empresa.findMany({ orderBy: { criadoEm: "desc" } });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Gerenciar Empresas</h2>
          <p className="text-slate-500 text-sm">Clientes cadastrados no sistema</p>
        </div>
        <NovaEmpresaForm />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{empresas.length} empresa{empresas.length !== 1 ? "s" : ""} cadastrada{empresas.length !== 1 ? "s" : ""}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Logo</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>CNPJ/CPF</TableHead>
                <TableHead>Cidade/UF</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Cadastro</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {empresas.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="text-xs text-slate-400">#{e.id}</TableCell>
                  <TableCell>
                    {e.logoPath ? (
                      <img src={e.logoPath} alt={e.nome} className="h-8 w-8 rounded object-cover" />
                    ) : (
                      <div className="h-8 w-8 rounded bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                        {e.nome.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    {e.nome}
                    {e.isAdmin && <span className="ml-1.5 text-xs bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded">admin</span>}
                  </TableCell>
                  <TableCell className="text-sm">{e.email}</TableCell>
                  <TableCell className="text-xs text-slate-500">{e.cnpj ?? e.cpf ?? "—"}</TableCell>
                  <TableCell className="text-xs text-slate-500">{e.cidade ? `${e.cidade}/${e.uf}` : "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{e.plano}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${e.ativo ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-red-100 text-red-700 hover:bg-red-100"}`}>
                      {e.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-400">
                    {new Date(e.criadoEm).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <BotoesEmpresa id={e.id} ativo={e.ativo} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
