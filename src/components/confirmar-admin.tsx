"use client";

import { useState, useRef, useCallback } from "react";
import { Lock, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  /** Texto descrevendo a ação (ex: "Excluir sessão PIVE de 12/03/2025") */
  descricao: string;
  /** Chamado após senha confirmada com sucesso */
  onConfirmado: () => void;
  /** Elemento que dispara o modal (botão de excluir/editar) */
  children: React.ReactNode;
}

/**
 * Envolve qualquer botão de editar/excluir e pede a senha do admin antes de prosseguir.
 * Colaboradores sempre veem o modal. Admins são verificados via API.
 * Uso:
 *   <ConfirmarAdmin descricao="Excluir cliente X" onConfirmado={() => excluirCliente(id)}>
 *     <button>Excluir</button>
 *   </ConfirmarAdmin>
 */
export function ConfirmarAdmin({ descricao, onConfirmado, children }: Props) {
  const [aberto,    setAberto]    = useState(false);
  const [senha,     setSenha]     = useState("");
  const [erro,      setErro]      = useState("");
  const [loading,   setLoading]   = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const abrir = useCallback(async () => {
    // Se a senha do admin foi digitada nos últimos 30 min, executa direto
    try {
      const r = await fetch("/api/verificar-senha-admin");
      if (r.ok && (await r.json()).ok) { onConfirmado(); return; }
    } catch { /* sem conexão: cai no modal */ }
    setSenha("");
    setErro("");
    setAberto(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [onConfirmado]);

  async function confirmar() {
    if (!senha) { setErro("Digite a senha do administrador."); return; }
    setLoading(true);
    setErro("");
    try {
      const res  = await fetch("/api/verificar-senha-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      const data = await res.json();
      if (data.ok) {
        setAberto(false);
        onConfirmado();
      } else {
        setErro("Senha incorreta.");
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Clone do children com onClick injetado */}
      <span onClick={abrir} style={{ display: "contents" }}>
        {children}
      </span>

      {/* Modal */}
      {aberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <Lock size={16} className="text-red-500" /> Confirmação do Administrador
              </div>
              <button onClick={() => setAberto(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-slate-600">
              Para <span className="font-medium text-slate-800">{descricao}</span>, insira a senha do administrador da empresa:
            </p>

            <Input
              ref={inputRef}
              type="password"
              placeholder="Senha do administrador"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirmar()}
              className={erro ? "border-red-400" : ""}
            />

            {erro && <p className="text-xs text-red-500">{erro}</p>}

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setAberto(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button onClick={confirmar} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white">
                {loading ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
