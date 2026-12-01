"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pencil } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { updateCliente, updateDoadora, updateTouro } from "./actions";

type ClienteComMetrica = {
  id:            number;
  nome:          string;
  fazenda:       string | null;
  razaoSocial:   string | null;
  endereco:      string | null;
  telefone:      string | null;
  numSessoes:    number;
  totalEmbrioes: number;
  totalFaturado: number | null;
};

type DoadoraComMetrica = {
  id:            number;
  rgd:           string;
  nome:          string;
  raca:          string;
  clienteId:     number | null;
  clienteNome:   string | null;
  numSessoes:    number;
  totalEmbrioes: number;
  ultimaOpu:     string | null;
};

type TouroComMetrica = {
  id:            number;
  rgd:           string;
  nome:          string;
  raca:          string;
  tipoSemen:     string;
  numSessoes:    number;
  totalEmbrioes: number;
  taxaMedia:     number | null;
};

type Props = {
  clientes: ClienteComMetrica[];
  doadoras: DoadoraComMetrica[];
  touros:   TouroComMetrica[];
};

export function FiltroCadastro({ clientes, doadoras, touros }: Props) {
  const [busca, setBusca] = useState("");

  const [editingCliente, setEditingCliente] = useState<ClienteComMetrica | null>(null);
  const [editingDoadora, setEditingDoadora] = useState<DoadoraComMetrica | null>(null);
  const [editingTouro,   setEditingTouro]   = useState<TouroComMetrica | null>(null);
  const [editClienteId,  setEditClienteId]  = useState("");
  const [editTipoSemen,  setEditTipoSemen]  = useState("CONVENCIONAL");

  const q = busca.toLowerCase().trim();

  const clientesFiltrados = useMemo(
    () => (q ? clientes.filter((c) => c.nome.toLowerCase().includes(q) || (c.fazenda ?? "").toLowerCase().includes(q)) : clientes),
    [clientes, q]
  );

  const doadorasFiltradas = useMemo(
    () => (q ? doadoras.filter((d) =>
      d.nome.toLowerCase().includes(q) ||
      d.rgd.toLowerCase().includes(q) ||
      d.raca.toLowerCase().includes(q) ||
      (d.clienteNome ?? "").toLowerCase().includes(q)
    ) : doadoras),
    [doadoras, q]
  );

  const tourosFiltrados = useMemo(
    () => (q ? touros.filter((t) => t.nome.toLowerCase().includes(q) || t.rgd.toLowerCase().includes(q) || t.raca.toLowerCase().includes(q)) : touros),
    [touros, q]
  );

  function startEditDoadora(d: DoadoraComMetrica) {
    setEditClienteId(d.clienteId ? String(d.clienteId) : "none");
    setEditingDoadora(d);
  }

  function startEditTouro(t: TouroComMetrica) {
    setEditTipoSemen(t.tipoSemen || "CONVENCIONAL");
    setEditingTouro(t);
  }

  return (
    <div>
      <div className="mb-4">
        <Input
          placeholder="Buscar por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ── Clientes ── */}
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6 pb-3">
            <h3 className="text-sm font-semibold leading-none tracking-tight">
              Clientes ({clientesFiltrados.length})
            </h3>
          </div>
          <div className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome / Fazenda</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientesFiltrados.map((c) => (
                  <TableRow key={c.id} className="hover:bg-slate-50">
                    <TableCell className="p-0">
                      <Link
                        href={`/relatorios?tipo=cliente&entidadeId=${c.id}`}
                        className="flex w-full px-4 py-3"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {c.nome}
                            {c.fazenda && (
                              <span className="font-normal text-slate-500"> — {c.fazenda}</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            [{c.numSessoes} {c.numSessoes === 1 ? "sessão" : "sessões"} · {c.totalEmbrioes} emb{c.totalFaturado !== null && ` · ${formatBRL(c.totalFaturado)} faturado`}]
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="w-8 pr-2 text-right">
                      <button
                        onClick={() => setEditingCliente(c)}
                        className="rounded p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Editar"
                      >
                        <Pencil size={12} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {clientesFiltrados.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-slate-400 py-6 text-sm">
                      Nenhum cliente encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* ── Doadoras ── */}
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6 pb-3">
            <h3 className="text-sm font-semibold leading-none tracking-tight">
              Doadoras ({doadorasFiltradas.length})
            </h3>
          </div>
          <div className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>RGD / Nome</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {doadorasFiltradas.map((d) => (
                  <TableRow key={d.id} className="hover:bg-slate-50">
                    <TableCell className="p-0">
                      <Link
                        href={`/relatorios?tipo=doadora&entidadeId=${d.id}`}
                        className="flex w-full px-4 py-3"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">
                            <span className="font-mono text-xs text-slate-500 mr-1">{d.rgd}</span>
                            {d.nome}{" "}
                            <span className="font-normal text-slate-500">({d.raca})</span>
                          </p>
                          {d.clienteNome && (
                            <p className="text-xs text-emerald-700 font-medium mt-0.5">{d.clienteNome}</p>
                          )}
                          <p className="text-xs text-slate-400 mt-0.5">
                            [{d.numSessoes} {d.numSessoes === 1 ? "sessão" : "sessões"} · {d.totalEmbrioes} emb · última:{" "}
                            {d.ultimaOpu ?? "—"}]
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="w-8 pr-2 text-right">
                      <button
                        onClick={() => startEditDoadora(d)}
                        className="rounded p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Editar"
                      >
                        <Pencil size={12} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {doadorasFiltradas.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-slate-400 py-6 text-sm">
                      Nenhuma doadora encontrada
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* ── Touros ── */}
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6 pb-3">
            <h3 className="text-sm font-semibold leading-none tracking-tight">
              Touros ({tourosFiltrados.length})
            </h3>
          </div>
          <div className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>RGD / Nome</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tourosFiltrados.map((t) => (
                  <TableRow key={t.id} className="hover:bg-slate-50">
                    <TableCell className="p-0">
                      <Link
                        href={`/relatorios?tipo=touro&entidadeId=${t.id}`}
                        className="flex w-full px-4 py-3"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium">
                            <span className="font-mono text-xs text-slate-500 mr-1">{t.rgd}</span>
                            {t.nome}{" "}
                            <span className="font-normal text-slate-500">({t.raca})</span>
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            [{t.numSessoes} {t.numSessoes === 1 ? "sessão" : "sessões"} · {t.totalEmbrioes} emb · taxa média:{" "}
                            {t.taxaMedia !== null ? `${t.taxaMedia.toFixed(0)}%` : "—"}]
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="w-8 pr-2 text-right">
                      <button
                        onClick={() => startEditTouro(t)}
                        className="rounded p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Editar"
                      >
                        <Pencil size={12} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {tourosFiltrados.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center text-slate-400 py-6 text-sm">
                      Nenhum touro encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* ── Dialog editar Cliente ── */}
      <Dialog open={editingCliente !== null} onOpenChange={(o) => { if (!o) setEditingCliente(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Editar Cliente</DialogTitle></DialogHeader>
          {editingCliente && (
            <form
              action={async (fd) => { await updateCliente(fd); setEditingCliente(null); }}
              className="flex flex-col gap-3"
            >
              <input type="hidden" name="id" value={editingCliente.id} />
              <div>
                <Label>Nome fantasia</Label>
                <Input name="nome" required defaultValue={editingCliente.nome} />
              </div>
              <div>
                <Label>Razão social</Label>
                <Input name="razaoSocial" defaultValue={editingCliente.razaoSocial ?? ""} />
              </div>
              <div>
                <Label>Fazenda</Label>
                <Input name="fazenda" defaultValue={editingCliente.fazenda ?? ""} />
              </div>
              <div>
                <Label>Endereço</Label>
                <Input name="endereco" defaultValue={editingCliente.endereco ?? ""} />
              </div>
              <div>
                <Label>Telefone</Label>
                <Input name="telefone" defaultValue={editingCliente.telefone ?? ""} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingCliente(null)}>Cancelar</Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Dialog editar Doadora ── */}
      <Dialog open={editingDoadora !== null} onOpenChange={(o) => { if (!o) setEditingDoadora(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Editar Doadora</DialogTitle></DialogHeader>
          {editingDoadora && (
            <form
              action={async (fd) => {
                if (editClienteId && editClienteId !== "none") fd.set("clienteId", editClienteId);
                await updateDoadora(fd);
                setEditingDoadora(null);
              }}
              className="flex flex-col gap-3"
            >
              <input type="hidden" name="id" value={editingDoadora.id} />
              <div><Label>RGD</Label><Input name="rgd" required defaultValue={editingDoadora.rgd} /></div>
              <div><Label>Nome</Label><Input name="nome" required defaultValue={editingDoadora.nome} /></div>
              <div><Label>Raça</Label><Input name="raca" required defaultValue={editingDoadora.raca} /></div>
              <div>
                <Label>Proprietário (Cliente)</Label>
                <Select value={editClienteId} onValueChange={(v) => setEditClienteId(v ?? "none")}>
                  <SelectTrigger><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">— Nenhum —</SelectItem>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingDoadora(null)}>Cancelar</Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Dialog editar Touro ── */}
      <Dialog open={editingTouro !== null} onOpenChange={(o) => { if (!o) setEditingTouro(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Editar Touro</DialogTitle></DialogHeader>
          {editingTouro && (
            <form
              action={async (fd) => {
                fd.set("tipoSemen", editTipoSemen);
                await updateTouro(fd);
                setEditingTouro(null);
              }}
              className="flex flex-col gap-3"
            >
              <input type="hidden" name="id" value={editingTouro.id} />
              <div><Label>RGD</Label><Input name="rgd" required defaultValue={editingTouro.rgd} /></div>
              <div><Label>Nome</Label><Input name="nome" required defaultValue={editingTouro.nome} /></div>
              <div><Label>Raça</Label><Input name="raca" required defaultValue={editingTouro.raca} /></div>
              <div>
                <Label>Tipo de Sêmen</Label>
                <div className="flex gap-2 mt-1">
                  {["CONVENCIONAL", "SEXADO"].map((t) => (
                    <button key={t} type="button"
                      onClick={() => setEditTipoSemen(t)}
                      className={`flex-1 text-xs px-3 py-2 rounded-md border transition-colors ${editTipoSemen === t ? "bg-green-600 text-white border-green-600" : "bg-white text-slate-600 border-slate-200 hover:border-green-400"}`}>
                      {t === "CONVENCIONAL" ? "Convencional" : "Sexado"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingTouro(null)}>Cancelar</Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
