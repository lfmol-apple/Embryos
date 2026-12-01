"use client";

import { useState } from "react";
import { criarSessaoPive } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import type { Doadora, Touro, Cliente, EstoqueSemen } from "@/generated/prisma";

type EstoqueComCliente = EstoqueSemen & { cliente: { nome: string } | null };

interface Props {
  doadoras: Doadora[];
  touros: Touro[];
  clientes: Cliente[];
  estoques: EstoqueComCliente[];
  podeFaturar?: boolean;
}

export function PiveForm({ doadoras, touros, clientes, estoques, podeFaturar = false }: Props) {
  const [open,             setOpen]             = useState(false);
  const [doadoraBusca,     setDoadoraBusca]     = useState("");
  const [doadoraId,        setDoadoraId]        = useState("");
  const [touroId,          setTouroId]          = useState("");
  const [clienteId,        setClienteId]        = useState("");
  const [gerarFaturamento, setGerarFaturamento] = useState(false);
  const [estoqueSemenId,   setEstoqueSemenId]   = useState("");

  const estoquesTouro = touroId
    ? estoques.filter((e) => e.touroId === parseInt(touroId))
    : [];

  const estoqueAtual = estoqueSemenId
    ? estoquesTouro.find((e) => String(e.id) === estoqueSemenId)
    : null;

  function formatEstoque(e: EstoqueComCliente) {
    const parts = [
      e.partida ? `Partida ${e.partida}` : null,
      e.tipoSemen === "SEXADO" ? "Sexado" : "Conv.",
      e.tipoPartida === "INTERNACIONAL" ? "Importado" : null,
      `Btj ${e.botijao} / ${e.caneco} / Rack ${e.rack}`,
      `${e.numPalhetas} doses`,
      e.cliente ? `(${e.cliente.nome})` : null,
    ].filter(Boolean);
    return parts.join(" · ");
  }

  async function handleSubmit(formData: FormData) {
    formData.set("doadoraId",        doadoraId);
    formData.set("touroId",          touroId);
    formData.set("clienteId",        clienteId);
    formData.set("gerarFaturamento", gerarFaturamento ? "1" : "0");
    if (estoqueSemenId) formData.set("estoqueSemenId", estoqueSemenId);
    await criarSessaoPive(formData);
    setOpen(false);
    setGerarFaturamento(false);
    setEstoqueSemenId("");
    setDoadoraBusca("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus size={16} className="mr-1" /> Nova Sessão
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova Sessão PIVE</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="col-span-2">
            <Label>Data OPU</Label>
            <Input type="date" name="dataOpu" required />
          </div>

          <div>
            <Label>Doadora</Label>
            <Input
              placeholder="Buscar por RGD ou nome..."
              value={doadoraBusca}
              onChange={(e) => setDoadoraBusca(e.target.value)}
              className="mb-1 h-8 text-sm"
            />
            <Select value={doadoraId} onValueChange={(v) => setDoadoraId(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {doadoras
                  .filter((d) => !doadoraBusca ||
                    (d.rgd ?? "").toLowerCase().includes(doadoraBusca.toLowerCase()) ||
                    d.nome.toLowerCase().includes(doadoraBusca.toLowerCase())
                  )
                  .map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.rgd ? `${d.rgd} — ${d.nome}` : d.nome} ({d.raca})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Touro</Label>
            <Select value={touroId} onValueChange={(v) => { setTouroId(v ?? ""); setEstoqueSemenId(""); }} required>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {touros.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.nome} ({t.raca})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label>Cliente</Label>
            <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {clientes.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Sêmen Utilizado */}
          {touroId && (
            <div className="col-span-2 border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Sêmen Utilizado</p>
              {estoquesTouro.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Nenhum estoque cadastrado para este touro.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <Label>Partida / Localização</Label>
                    <Select value={estoqueSemenId} onValueChange={(v) => setEstoqueSemenId(v === "none" ? "" : (v ?? ""))}>
                      <SelectTrigger><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">— Não registrar baixa —</SelectItem>
                        {estoquesTouro.map((e) => (
                          <SelectItem key={e.id} value={String(e.id)}>
                            {formatEstoque(e)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {estoqueSemenId && estoqueSemenId !== "" && (
                    <div>
                      <Label>Doses usadas</Label>
                      <Input
                        type="number"
                        name="dosesUsadas"
                        min={0.01}
                        step={0.01}
                        max={estoqueAtual?.numPalhetas ?? undefined}
                        defaultValue={1}
                      />
                      {estoqueAtual && (
                        <p className="text-xs text-slate-400 mt-1">{estoqueAtual.numPalhetas} disponíveis</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">OPU — Aspiração</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "oocitosTotal",   label: "Total Aspirados" },
                { name: "oocitosviaveis", label: "Oóc. Viáveis" },
              ].map((f) => (
                <div key={f.name}>
                  <Label>{f.label}</Label>
                  <Input type="number" name={f.name} min={0} required defaultValue={0} />
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Lab — CIV e Produção</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "oocitosCiv",       label: "Oóc. CIV" },
                { name: "clivados",         label: "Clivados (D3)" },
                { name: "previa",           label: "Prévia (D5/D6)" },
                { name: "embProduzidos",    label: "Emb. Produzidos" },
                { name: "embEnviadosCampo", label: "Enviados a Campo" },
                { name: "te",              label: "TE (Frescos)" },
                { name: "vt",              label: "VT (Vitrificados)" },
                { name: "dt",              label: "DT (Congelados)" },
              ].map((f) => (
                <div key={f.name}>
                  <Label>{f.label}</Label>
                  <Input type="number" name={f.name} min={0} required defaultValue={0} />
                </div>
              ))}
            </div>
          </div>

          {/* Campos de fechamento */}
          <div className="col-span-2 border-t border-slate-200 pt-4 mt-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Fechamento (opcional)</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Data TE / Cong. / VT</Label>
                <Input type="date" name="dataTeCongVt" />
              </div>
              <div>
                <Label>Técnico OPU</Label>
                <Input type="text" name="tecnicoOpu" placeholder="Nome do técnico" />
              </div>
              <div>
                <Label>LAB. CAMPO</Label>
                <Input type="text" name="labCampo" placeholder="Nome do lab. campo" />
              </div>
            </div>
          </div>

          {/* Seção de faturamento opcional — só para o dono */}
          {podeFaturar && <div className="col-span-2 border-t border-slate-200 pt-4 mt-1">
            <div className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                id="gerarFatCheck"
                checked={gerarFaturamento}
                onChange={(e) => setGerarFaturamento(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 accent-green-700"
              />
              <Label htmlFor="gerarFatCheck" className="font-medium cursor-pointer text-sm text-slate-700">
                Gerar faturamento ao salvar
              </Label>
            </div>

            {gerarFaturamento && (
              <div className="grid grid-cols-2 gap-4 bg-green-50/50 rounded-lg p-3 border border-green-100">
                <div className="col-span-2">
                  <Label>Vencimento do Faturamento</Label>
                  <Input type="date" name="vencimentoFat" required />
                </div>
                <div>
                  <Label>Preço TE — R$/embrião</Label>
                  <Input type="number" name="precoTE" min={0} step={0.01} defaultValue={0} />
                </div>
                <div>
                  <Label>Preço VT — R$/embrião</Label>
                  <Input type="number" name="precoVT" min={0} step={0.01} defaultValue={0} />
                </div>
                <div>
                  <Label>Preço DT — R$/embrião</Label>
                  <Input type="number" name="precoDT" min={0} step={0.01} defaultValue={0} />
                </div>
              </div>
            )}
          </div>}

          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
