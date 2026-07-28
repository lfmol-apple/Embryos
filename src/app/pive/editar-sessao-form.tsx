"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { editarSessao } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, ClipboardList } from "lucide-react";
import Link from "next/link";
import { ConfirmarAdmin } from "@/components/confirmar-admin";
type SessaoCompleta = {
  id: number;
  dataOpu: Date | string;
  doadoraId: number;
  touroId: number;
  clienteId: number;
  oocitosTotal: number;
  oocitosviaveis: number;
  oocitosCiv: number;
  clivados: number;
  previa: number;
  embProduzidos: number;
  embEnviadosCampo: number;
  te: number;
  vt: number;
  dt: number;
  partida: string | null;
};

type EstoqueItem = {
  id: number;
  touroId: number;
  clienteId: number | null;
  tipoSemen: string;
  partida: string | null;
  tipoPartida: string | null;
  numPalhetas: number;
  botijao: string;
  caneco: string;
  rack: string;
  observacoes: string | null;
  cliente: { nome: string } | null;
};

type DoadoraItem = { id: number; nome: string; raca: string };
type TouroItem   = { id: number; nome: string; raca: string };
type ClienteItem = { id: number; nome: string };

interface Props {
  sessao: SessaoCompleta;
  doadoras: DoadoraItem[];
  touros: TouroItem[];
  clientes: ClienteItem[];
  estoques: EstoqueItem[];
  isEmpresaAdmin: boolean;
}

export function EditarSessaoForm({ sessao, doadoras, touros, clientes, estoques, isEmpresaAdmin }: Props) {
  const router = useRouter();
  const [open,           setOpen]           = useState(false);
  const [saved,          setSaved]          = useState(false);
  const [fichaUrl,       setFichaUrl]       = useState("");
  const [doadoraId,      setDoadoraId]      = useState(String(sessao.doadoraId));
  const [touroId,        setTouroId]        = useState(String(sessao.touroId));
  const [clienteId,      setClienteId]      = useState(String(sessao.clienteId));
  const [estoqueSemenId, setEstoqueSemenId] = useState(() => {
    if (!sessao.partida) return "";
    const match = estoques.find((e) => e.touroId === sessao.touroId && e.partida === sessao.partida);
    return match ? String(match.id) : "";
  });

  const estoquesTouro = estoques.filter((e) => e.touroId === parseInt(touroId));
  const estoqueAtual  = estoquesTouro.find((e) => String(e.id) === estoqueSemenId);

  async function handleSubmit(formData: FormData) {
    formData.set("doadoraId",      doadoraId);
    formData.set("touroId",        touroId);
    formData.set("clienteId",      clienteId);
    formData.set("estoqueSemenId", estoqueSemenId);
    await editarSessao(sessao.id, formData);

    const dataOpu    = (formData.get("dataOpu") as string) || dataOpuStr;
    const clivados   = parseInt(formData.get("clivados") as string) || 0;
    const url        = `/pive/fechamento?data=${dataOpu}&clienteId=${clienteId}`;

    if (clivados > 0) {
      setFichaUrl(url);
      setSaved(true);
    } else {
      setOpen(false);
      router.refresh();
    }
  }

  function fechar() {
    setOpen(false);
    setSaved(false);
    setFichaUrl("");
    router.refresh();
  }

  const dataOpuStr = (sessao.dataOpu instanceof Date
    ? sessao.dataOpu.toISOString()
    : sessao.dataOpu
  ).split("T")[0];

  return (
    <>
      {isEmpresaAdmin ? (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600"
          onClick={() => { setSaved(false); setOpen(true); }}
        >
          <Pencil size={14} />
        </Button>
      ) : (
        <ConfirmarAdmin descricao="editar esta sessão PIVE" onConfirmado={() => { setSaved(false); setOpen(true); }}>
          <Button variant="ghost" size="icon" className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600">
            <Pencil size={14} />
          </Button>
        </ConfirmarAdmin>
      )}

      <Dialog open={open} onOpenChange={(v) => { if (!v) fechar(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Sessão PIVE</DialogTitle>
          </DialogHeader>

          {saved ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="rounded-full bg-green-100 p-4">
                <ClipboardList size={32} className="text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-lg">Clivados salvos!</p>
                <p className="text-sm text-slate-500 mt-1">
                  Dados de clivagem registrados com sucesso.
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                <Link href={fichaUrl} onClick={fechar}>
                  <Button className="w-full bg-green-700 hover:bg-green-800">
                    <ClipboardList size={15} className="mr-2" />
                    Ver Relatório de Clivagem
                  </Button>
                </Link>
                <Button variant="outline" className="w-full" onClick={fechar}>
                  Fechar
                </Button>
              </div>
            </div>
          ) : (
            <form action={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="col-span-2">
                <Label>Data OPU</Label>
                <Input type="date" name="dataOpu" required defaultValue={dataOpuStr} />
              </div>

              <div>
                <Label>Doadora</Label>
                <Select value={doadoraId} onValueChange={(v) => setDoadoraId(v ?? "")} required>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {doadoras.map((d) => (
                      <SelectItem key={d.id} value={String(d.id)}>
                        {d.nome} ({d.raca})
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
                    {touros.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.nome} ({t.raca})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {estoquesTouro.length > 0 && (
                <div className="col-span-2">
                  <Label>Partida de Sêmen</Label>
                  <Select value={estoqueSemenId || "_nenhuma"} onValueChange={(v) => setEstoqueSemenId(v === "_nenhuma" ? "" : (v ?? ""))}>
                    <SelectTrigger><SelectValue placeholder="Selecione a partida" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_nenhuma">— Sem partida —</SelectItem>
                      {estoquesTouro.map((e) => (
                        <SelectItem key={e.id} value={String(e.id)}>
                          {[e.partida ? `Partida ${e.partida}` : null, e.tipoSemen, e.tipoPartida === "INTERNACIONAL" ? "Importado" : null, `Bot. ${e.botijao}`].filter(Boolean).join(" · ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {estoqueAtual && (
                    <p className="text-xs text-slate-400 mt-1">Saldo atual: {estoqueAtual.numPalhetas} palhetas · Botijão {estoqueAtual.botijao} · Caneco {estoqueAtual.caneco}</p>
                  )}
                </div>
              )}

              <div className="col-span-2">
                <Label>Cliente</Label>
                <Select value={clienteId} onValueChange={(v) => setClienteId(v ?? "")} required>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">OPU — Aspiração</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: "oocitosTotal",   label: "Total Aspirados",  defaultValue: sessao.oocitosTotal },
                    { name: "oocitosviaveis", label: "Oóc. Viáveis",     defaultValue: sessao.oocitosviaveis },
                  ].map((f) => (
                    <div key={f.name}>
                      <Label>{f.label}</Label>
                      <Input type="number" name={f.name} min={0} required defaultValue={f.defaultValue} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Lab — CIV e Produção</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: "oocitosCiv",       label: "Oóc. CIV",            defaultValue: sessao.oocitosCiv },
                    { name: "clivados",         label: "Clivados (D3)",        defaultValue: sessao.clivados },
                    { name: "previa",           label: "Prévia (D5/D6)",       defaultValue: sessao.previa },
                    { name: "embProduzidos",    label: "Emb. Produzidos",      defaultValue: sessao.embProduzidos },
                    { name: "embEnviadosCampo", label: "Enviados a Campo",     defaultValue: sessao.embEnviadosCampo },
                    { name: "te",               label: "TE (Frescos)",         defaultValue: sessao.te },
                    { name: "vt",               label: "VT (Vitrificados)",    defaultValue: sessao.vt },
                    { name: "dt",               label: "DT (Congelados)",      defaultValue: sessao.dt },
                  ].map((f) => (
                    <div key={f.name}>
                      <Label>{f.label}</Label>
                      <Input type="number" name={f.name} min={0} required defaultValue={f.defaultValue} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={fechar}>
                  Cancelar
                </Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
