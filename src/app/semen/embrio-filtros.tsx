"use client";

import { useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/format";
import { excluirEmbriao } from "./actions";
import { ConfirmarAdmin } from "@/components/confirmar-admin";

type EmbriaoItem = {
  id:          number;
  palheta:     string;
  numEmbrioes: number;
  tipo:        string;
  botijao:     string;
  caneco:      string;
  rack:        string;
  criadoEm:    Date | string;
  sessao: {
    doadora: { id: number; nome: string; rgd: string };
    touro:   { id: number; nome: string };
    cliente: { id: number; nome: string } | null;
  };
};

type Props = { embrioes: EmbriaoItem[]; isEmpresaAdmin: boolean };

export function EmbriaoFiltros({ embrioes, isEmpresaAdmin }: Props) {
  const [doadoraId, setDoadoraId] = useState("_todos");
  const [touroId,   setTouroId]   = useState("_todos");
  const [clienteId, setClienteId] = useState("_todos");
  const [tipo,      setTipo]      = useState("_todos");
  const [botijao,   setBotijao]   = useState("_todos");

  const doadoras = useMemo(() => {
    const map = new Map<number, string>();
    embrioes.forEach((e) => map.set(e.sessao.doadora.id, e.sessao.doadora.rgd ? `${e.sessao.doadora.rgd} — ${e.sessao.doadora.nome}` : e.sessao.doadora.nome));
    return [...map.entries()].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [embrioes]);

  const touros = useMemo(() => {
    const map = new Map<number, string>();
    embrioes.forEach((e) => map.set(e.sessao.touro.id, e.sessao.touro.nome));
    return [...map.entries()].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [embrioes]);

  const clientes = useMemo(() => {
    const map = new Map<number, string>();
    embrioes.forEach((e) => { if (e.sessao.cliente) map.set(e.sessao.cliente.id, e.sessao.cliente.nome); });
    return [...map.entries()].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [embrioes]);

  const botijoes = useMemo(
    () => [...new Set(embrioes.map((e) => e.botijao))].sort(),
    [embrioes]
  );

  const filtered = useMemo(() => embrioes.filter((e) => {
    if (doadoraId !== "_todos" && e.sessao.doadora.id !== parseInt(doadoraId)) return false;
    if (touroId   !== "_todos" && e.sessao.touro.id   !== parseInt(touroId))   return false;
    if (clienteId !== "_todos" && e.sessao.cliente?.id !== parseInt(clienteId)) return false;
    if (tipo      !== "_todos" && e.tipo !== tipo)     return false;
    if (botijao   !== "_todos" && e.botijao !== botijao) return false;
    return true;
  }), [embrioes, doadoraId, touroId, clienteId, tipo, botijao]);

  const hasFilter = doadoraId !== "_todos" || touroId !== "_todos" || clienteId !== "_todos" || tipo !== "_todos" || botijao !== "_todos";
  const totalEmb  = filtered.reduce((s, e) => s + e.numEmbrioes, 0);

  function limpar() {
    setDoadoraId("_todos"); setTouroId("_todos"); setClienteId("_todos");
    setTipo("_todos"); setBotijao("_todos");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wide self-end mb-2">
          <Filter size={11} /> Filtros
        </div>

        <div className="min-w-44">
          <Label className="text-xs mb-1 block">Doadora</Label>
          <Select value={doadoraId} onValueChange={(v) => setDoadoraId(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todas</SelectItem>
              {doadoras.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-36">
          <Label className="text-xs mb-1 block">Touro</Label>
          <Select value={touroId} onValueChange={(v) => setTouroId(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todos</SelectItem>
              {touros.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-36">
          <Label className="text-xs mb-1 block">Cliente</Label>
          <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todos</SelectItem>
              {clientes.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-28">
          <Label className="text-xs mb-1 block">Tipo</Label>
          <Select value={tipo} onValueChange={(v) => setTipo(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todos</SelectItem>
              <SelectItem value="VT">VT — Vitrificado</SelectItem>
              <SelectItem value="DT">DT — Direto</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-28">
          <Label className="text-xs mb-1 block">Botijão</Label>
          <Select value={botijao} onValueChange={(v) => setBotijao(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todos</SelectItem>
              {botijoes.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {hasFilter && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-slate-500" onClick={limpar}>
            Limpar
          </Button>
        )}
      </div>

      {hasFilter && filtered.length > 0 && (
        <p className="text-xs text-slate-500 mb-2">
          {filtered.length} palheta{filtered.length !== 1 ? "s" : ""} · {totalEmb} embrião{totalEmb !== 1 ? "ões" : ""}
        </p>
      )}

      <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Palheta</TableHead>
            <TableHead>Origem</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Local</TableHead>
            <TableHead className="text-right">Emb.</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-400 py-8">
                {embrioes.length === 0
                  ? "Nenhum embrião registrado."
                  : "Nenhum resultado para os filtros aplicados."}
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((e) => (
              <TableRow key={e.id}>
                <TableCell>
                  <span className="font-mono text-xs font-semibold text-slate-700">{e.palheta}</span>
                  <span className="block text-xs text-slate-400">{formatDate(e.criadoEm)}</span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-slate-600">{e.sessao.doadora.nome}</span>
                  <span className="block text-xs text-slate-400">× {e.sessao.touro.nome}</span>
                  {e.sessao.cliente && (
                    <span className="block text-xs text-emerald-700 font-medium">{e.sessao.cliente.nome}</span>
                  )}
                </TableCell>
                <TableCell>
                  <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${e.tipo === "DT" ? "bg-orange-100 text-orange-700" : "bg-cyan-100 text-cyan-700"}`}>
                    {e.tipo}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-slate-600">{e.botijao}</span>
                  <span className="block text-xs text-slate-400">{e.caneco} / {e.rack}</span>
                </TableCell>
                <TableCell className="text-right font-bold">{e.numEmbrioes}</TableCell>
                <TableCell>
                  {isEmpresaAdmin ? (
                    <form action={excluirEmbriao.bind(null, e.id)}>
                      <Button type="submit" variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 h-7 w-7">
                        <Trash2 size={13} />
                      </Button>
                    </form>
                  ) : (
                    <ConfirmarAdmin descricao="excluir este embrião" onConfirmado={() => excluirEmbriao(e.id)}>
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 h-7 w-7">
                        <Trash2 size={13} />
                      </Button>
                    </ConfirmarAdmin>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}
