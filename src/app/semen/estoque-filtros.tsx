"use client";

import { useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Trash2 } from "lucide-react";
import { excluirEstoqueSemen } from "./actions";

type EstoqueItem = {
  id: number;
  touro: { id: number; nome: string; raca: string };
  clienteId?: number | null;
  tipoSemen: string;
  partida?: string | null;
  tipoPartida?: string | null;
  numPalhetas: number;
  botijao: string;
  caneco: string;
  rack: string;
};

type Props = {
  estoque: EstoqueItem[];
  touros: { id: number; nome: string }[];
  clientes: { id: number; nome: string }[];
};

export function EstoqueSemenFiltros({ estoque, touros, clientes }: Props) {
  const [clienteId, setClienteId] = useState("_todos");
  const [touroId, setTouroId] = useState("_todos");
  const [tipoSemen, setTipoSemen] = useState("_todos");
  const [botijao, setBotijao] = useState("_todos");

  const botijoes = [...new Set(estoque.map((e) => e.botijao))].sort();

  const filtered = useMemo(() => {
    return estoque.filter((e) => {
      if (clienteId !== "_todos" && e.clienteId !== parseInt(clienteId)) return false;
      if (touroId !== "_todos" && e.touro.id !== parseInt(touroId)) return false;
      if (tipoSemen !== "_todos" && e.tipoSemen !== tipoSemen) return false;
      if (botijao !== "_todos" && e.botijao !== botijao) return false;
      return true;
    });
  }, [estoque, clienteId, touroId, tipoSemen, botijao]);

  const hasFilter = clienteId !== "_todos" || touroId !== "_todos" || tipoSemen !== "_todos" || botijao !== "_todos";
  const totalPalhetas = parseFloat(filtered.reduce((s, e) => s + e.numPalhetas, 0).toFixed(4));

  function limpar() {
    setClienteId("_todos");
    setTouroId("_todos");
    setTipoSemen("_todos");
    setBotijao("_todos");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wide self-end mb-2">
          <Filter size={11} /> Filtros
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

        <div className="min-w-32">
          <Label className="text-xs mb-1 block">Tipo</Label>
          <Select value={tipoSemen} onValueChange={(v) => setTipoSemen(v ?? "_todos")}>
            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="_todos">Todos</SelectItem>
              <SelectItem value="CONVENCIONAL">Convencional</SelectItem>
              <SelectItem value="SEXADO">Sexado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-32">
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
          {filtered.length} entrada{filtered.length !== 1 ? "s" : ""} · {totalPalhetas} palheta{totalPalhetas !== 1 ? "s" : ""}
        </p>
      )}

      <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Touro</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Partida</TableHead>
            <TableHead>Local</TableHead>
            <TableHead className="text-right">Palhetas</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-slate-400 py-10">
                {estoque.length === 0
                  ? 'Nenhuma entrada. Use "Nova Entrada" para adicionar.'
                  : "Nenhum resultado para os filtros aplicados."}
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((e) => (
              <TableRow key={e.id}>
                <TableCell>
                  <span className="font-medium text-sm">{e.touro.nome}</span>
                  <span className="block text-xs text-slate-400">{e.touro.raca}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-slate-600">
                    {e.clienteId ? (clientes.find(c => c.id === e.clienteId)?.nome ?? "—") : "—"}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge className={e.tipoSemen === "SEXADO" ? "bg-purple-100 text-purple-700 border-0" : "bg-blue-100 text-blue-700 border-0"}>
                    {e.tipoSemen === "SEXADO" ? "Sexado" : "Conv."}
                  </Badge>
                </TableCell>
                <TableCell>
                  {e.partida ? (
                    <>
                      <span className="text-xs font-mono text-slate-700">{e.partida}</span>
                      <span className="block text-[10px] text-slate-400">
                        {e.tipoPartida === "NACIONAL" ? "Nacional" : "Internacional"}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <span className="text-xs text-slate-600">{e.botijao}</span>
                  <span className="block text-xs text-slate-400">{e.caneco} / {e.rack}</span>
                </TableCell>
                <TableCell className="text-right font-bold">{parseFloat(e.numPalhetas.toFixed(4))}</TableCell>
                <TableCell>
                  <form action={excluirEstoqueSemen.bind(null, e.id)}>
                    <Button type="submit" variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 h-7 w-7">
                      <Trash2 size={13} />
                    </Button>
                  </form>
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
