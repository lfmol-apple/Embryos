"use client";

import { useActionState, useState } from "react";
import { criarUsuario, ativarUsuario, desativarUsuario, excluirUsuario, redefinirSenhaUsuario } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Loader2, UserPlus, KeyRound, Trash2, Power } from "lucide-react";

interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
  criadoEm: Date;
}

export function UsuariosClient({ usuarios }: { usuarios: Usuario[] }) {
  const [state, action, pending] = useActionState(criarUsuario, null);
  const [redefinindo, setRedefinindo] = useState<number | null>(null);
  const [novaSenha, setNovaSenha] = useState("");
  const [msgRed, setMsgRed] = useState<{ id: number; msg: string; ok: boolean } | null>(null);

  async function handleRedefinir(id: number) {
    if (novaSenha.length < 8) { setMsgRed({ id, msg: "Mínimo 8 caracteres.", ok: false }); return; }
    const res = await redefinirSenhaUsuario(id, novaSenha);
    if (res?.error) { setMsgRed({ id, msg: res.error, ok: false }); return; }
    setMsgRed({ id, msg: "Senha redefinida!", ok: true });
    setNovaSenha("");
    setTimeout(() => { setRedefinindo(null); setMsgRed(null); }, 1500);
  }

  return (
    <div className="space-y-6">
      {/* Formulário novo usuário */}
      <div className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide flex items-center gap-2">
          <UserPlus size={15} /> Adicionar Colaborador
        </h2>

        {state?.ok && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-green-700 text-sm">
            <CheckCircle2 size={14} /> Usuário criado com sucesso!
          </div>
        )}
        {state?.error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-red-600 text-sm">
            <AlertCircle size={14} /> {state.error}
          </div>
        )}

        <form action={action} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nome">Nome *</Label>
            <Input id="nome" name="nome" placeholder="João Silva" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">E-mail *</Label>
            <Input id="email" name="email" type="email" placeholder="joao@empresa.com" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="senha">Senha inicial *</Label>
            <Input id="senha" name="senha" type="password" placeholder="mín. 8 chars" required />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 size={14} className="animate-spin mr-2" /> : <UserPlus size={14} className="mr-2" />}
              Criar colaborador
            </Button>
          </div>
        </form>
      </div>

      {/* Lista de usuários */}
      <div className="rounded-xl border bg-white overflow-hidden">
        <div className="px-5 py-3 border-b bg-slate-50">
          <h2 className="text-sm font-semibold text-slate-700">Colaboradores cadastrados ({usuarios.length})</h2>
        </div>

        {usuarios.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Nenhum colaborador ainda.</p>
        ) : (
          <div className="divide-y">
            {usuarios.map((u) => (
              <div key={u.id} className="px-5 py-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{u.nome}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.ativo ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                      {u.ativo ? "Ativo" : "Inativo"}
                    </span>
                    <button
                      onClick={() => u.ativo ? desativarUsuario(u.id) : ativarUsuario(u.id)}
                      title={u.ativo ? "Desativar" : "Ativar"}
                      className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                    >
                      <Power size={14} />
                    </button>
                    <button
                      onClick={() => { setRedefinindo(redefinindo === u.id ? null : u.id); setNovaSenha(""); setMsgRed(null); }}
                      title="Redefinir senha"
                      className="p-1.5 rounded hover:bg-blue-50 text-blue-500"
                    >
                      <KeyRound size={14} />
                    </button>
                    <button
                      onClick={() => { if (confirm(`Excluir ${u.nome}?`)) excluirUsuario(u.id); }}
                      title="Excluir"
                      className="p-1.5 rounded hover:bg-red-50 text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {redefinindo === u.id && (
                  <div className="flex gap-2 items-center pl-1">
                    <Input
                      type="password"
                      placeholder="Nova senha (mín. 8 chars)"
                      value={novaSenha}
                      onChange={(e) => setNovaSenha(e.target.value)}
                      className="h-8 text-sm max-w-xs"
                    />
                    <Button size="sm" onClick={() => handleRedefinir(u.id)}>Salvar</Button>
                    <button onClick={() => { setRedefinindo(null); setMsgRed(null); }} className="text-xs text-slate-400 hover:text-slate-600">Cancelar</button>
                    {msgRed?.id === u.id && (
                      <span className={`text-xs ${msgRed.ok ? "text-green-600" : "text-red-500"}`}>{msgRed.msg}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
