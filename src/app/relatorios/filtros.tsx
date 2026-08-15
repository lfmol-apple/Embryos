"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, X } from "lucide-react";
import type { Doadora, Touro, Cliente } from "@/generated/prisma";

interface Props {
  doadoras: Doadora[];
  touros:   Touro[];
  clientes: Cliente[];
  tecnicos: string[];
  labs:     string[];
  tourosPartidas: { touroId: number; partidas: string[] }[];
  initialTipo:          string;
  initialEntidadeId:    string;
  initialDataInicio:    string;
  initialDataFim:       string;
  initialModo:          string;
  initialClienteFilter: string;
  initialPartida:       string;
  initialFiltroDoadora: string;
  initialFiltroTouro:   string;
}

export function FiltrosRelatorio({
  doadoras, touros, clientes, tecnicos, labs, tourosPartidas,
  initialTipo, initialEntidadeId, initialDataInicio, initialDataFim, initialModo,
  initialClienteFilter, initialPartida, initialFiltroDoadora, initialFiltroTouro,
}: Props) {
  const router = useRouter();
  const [tipo,          setTipo]          = useState(initialTipo);
  const [entidadeId,    setEntidadeId]    = useState(initialEntidadeId);
  const [dataInicio,    setDataInicio]    = useState(initialDataInicio);
  const [dataFim,       setDataFim]       = useState(initialDataFim);
  const [modo,          setModo]          = useState(initialModo);
  const [clienteFilter, setClienteFilter] = useState(initialClienteFilter);
  const [partida,       setPartida]       = useState(initialPartida);
  const [filtroDoadora, setFiltroDoadora] = useState(initialFiltroDoadora);
  const [filtroTouro,   setFiltroTouro]   = useState(initialFiltroTouro);
  const [busca,         setBusca]         = useState(() => {
    if (!initialEntidadeId || !initialTipo) return "";
    if (initialTipo === "touro") {
      const t = (touros ?? []).find((x) => String(x.id) === initialEntidadeId);
      return t ? (t.rgd ? `${t.rgd} — ${t.nome}` : t.nome) : "";
    }
    if (initialTipo === "doadora") {
      const d = (doadoras ?? []).find((x) => String(x.id) === initialEntidadeId);
      return d ? (d.rgd ? `${d.rgd} — ${d.nome}` : d.nome) : "";
    }
    if (initialTipo === "cliente") {
      const c = (clientes ?? []).find((x) => String(x.id) === initialEntidadeId);
      return c?.nome ?? "";
    }
    return initialEntidadeId;
  });
  const [dropOpen,  setDropOpen]  = useState(false);
  const [mounted,   setMounted]   = useState(false);
  const [dropStyle, setDropStyle] = useState<React.CSSProperties>({});

  const dropRef   = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  function calcDropStyle() {
    if (!dropRef.current) return;
    const rect = dropRef.current.getBoundingClientRect();
    setDropStyle({
      position: "fixed",
      top:      rect.bottom + 4,
      left:     rect.left,
      width:    rect.width,
      maxHeight: "16rem",
      zIndex:   9999,
    });
  }

  useEffect(() => {
    function handler(e: MouseEvent) {
      const inInput  = dropRef.current?.contains(e.target as Node);
      const inPortal = portalRef.current?.contains(e.target as Node);
      if (!inInput && !inPortal) setDropOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!dropOpen) return;
    const update = () => calcDropStyle();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize",  update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize",  update);
    };
  }, [dropOpen]);

  function handleTipo(v: string | null) {
    setTipo(v ?? "");
    setEntidadeId("");
    setClienteFilter("");
    setPartida("");
    setBusca("");
    setFiltroDoadora("");
    setFiltroTouro("");
    setDropOpen(false);
  }

  function selecionarEntidade(id: string, nome: string) {
    setEntidadeId(id);
    setBusca(nome);
    setPartida("");
    setDropOpen(false);
  }

  function limpar() {
    setTipo("");
    setEntidadeId("");
    setDataInicio("");
    setDataFim("");
    setModo("");
    setClienteFilter("");
    setPartida("");
    setBusca("");
    setFiltroDoadora("");
    setFiltroTouro("");
    setDropOpen(false);
    router.push("/relatorios");
  }

  function buscar() {
    const temAlgo = !!(tipo || clienteFilter || filtroDoadora || filtroTouro || dataInicio || dataFim);
    if (!temAlgo) return;
    const p = new URLSearchParams();
    if (tipo)          p.set("tipo",          tipo);
    if (entidadeId)    p.set("entidadeId",    entidadeId);
    if (dataInicio)    p.set("dataInicio",    dataInicio);
    if (dataFim)       p.set("dataFim",       dataFim);
    if (modo)          p.set("modo",          modo);
    if (clienteFilter) p.set("clienteFilter", clienteFilter);
    if (partida)       p.set("partida",       partida);
    if (filtroDoadora) p.set("filtroDoadora", filtroDoadora);
    if (filtroTouro)   p.set("filtroTouro",   filtroTouro);
    router.push(`/relatorios?${p.toString()}`);
  }

  const entidadesBase: { id: string; nome: string }[] =
    tipo === "doadora" ? doadoras
      .filter((d) => !clienteFilter || String(d.clienteId) === clienteFilter)
      .map((d) => ({ id: String(d.id), nome: d.rgd ? `${d.rgd} — ${d.nome}` : d.nome }))
    : tipo === "touro"      ? touros.map((t)   => ({ id: String(t.id), nome: t.rgd ? `${t.rgd} — ${t.nome}` : t.nome }))
    : tipo === "cliente"    ? clientes.map((c)  => ({ id: String(c.id), nome: c.nome }))
    : tipo === "tecnicoopu" ? tecnicos.map((t)  => ({ id: t,            nome: t }))
    : tipo === "labcampo"   ? labs.map((l)      => ({ id: l,            nome: l }))
    : [];

  const sugestoes = busca.trim().length > 0
    ? entidadesBase.filter((e) => e.nome.toLowerCase().includes(busca.toLowerCase()))
    : entidadesBase;

  const partidasParaTouro: string[] =
    tipo === "touro" && entidadeId
      ? ((tourosPartidas ?? []).find((tp) => tp.touroId === parseInt(entidadeId))?.partidas ?? [])
      : [];

  // Mostrar filtro de cliente: quando tipo=doadora/touro OU modo livre (sem tipo)
  const showClienteFilter  = tipo === "doadora" || tipo === "touro" || !tipo;
  // Mostrar filtro de doadora: quando tipo=touro/cliente OU modo livre
  const showFiltroDoadora  = tipo === "touro" || tipo === "cliente" || !tipo;
  // Mostrar filtro de touro: quando tipo=doadora/cliente OU modo livre
  const showFiltroTouro    = tipo === "doadora" || tipo === "cliente" || !tipo;
  const showPartidaFilter  = tipo === "touro" && !!entidadeId && partidasParaTouro.length > 0;
  const showAutocomplete   = tipo === "doadora" || tipo === "touro" || tipo === "cliente" || tipo === "tecnicoopu" || tipo === "labcampo";

  const temFiltrosAtivos   = !!(tipo || entidadeId || dataInicio || dataFim || clienteFilter || partida || filtroDoadora || filtroTouro);
  const canBuscar          = !!(tipo || clienteFilter || filtroDoadora || filtroTouro || dataInicio || dataFim);

  const labels: Record<string, string> = {
    doadora: "Doadora", touro: "Touro", cliente: "Cliente",
    tecnicoopu: "Técnico OPU", labcampo: "Lab. Campo",
  };

  return (
    <Card className="mb-6 print:hidden">
      <CardContent className="pt-4 pb-4">
        <div className="flex flex-wrap gap-3 items-end">

          {/* Tipo */}
          <div className="min-w-36">
            <Label className="text-xs mb-1 block">Tipo</Label>
            <Select value={tipo || "_livre"} onValueChange={(v) => handleTipo(v === "_livre" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Livre (sem tipo)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_livre">Livre (sem tipo)</SelectItem>
                <SelectItem value="doadora">Doadora</SelectItem>
                <SelectItem value="touro">Touro</SelectItem>
                <SelectItem value="cliente">Cliente</SelectItem>
                <SelectItem value="tecnicoopu">Técnico OPU</SelectItem>
                <SelectItem value="labcampo">Lab. Campo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filtro de Cliente */}
          {showClienteFilter && (
            <div className="min-w-40">
              <Label className="text-xs mb-1 block">Cliente</Label>
              <Select
                value={clienteFilter || "_todos"}
                onValueChange={(v) => {
                  setClienteFilter(v === "_todos" ? "" : (v ?? ""));
                  if (tipo === "doadora") { setEntidadeId(""); setBusca(""); }
                }}
              >
                <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_todos">Todos</SelectItem>
                  {clientes.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Filtro de Doadora (AND) */}
          {showFiltroDoadora && (
            <div className="min-w-40">
              <Label className="text-xs mb-1 block">Doadora</Label>
              <Select
                value={filtroDoadora || "_todas"}
                onValueChange={(v) => setFiltroDoadora(v === "_todas" ? "" : (v ?? ""))}
              >
                <SelectTrigger><SelectValue placeholder="Todas" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_todas">Todas</SelectItem>
                  {doadoras.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.rgd ? `${d.rgd} — ${d.nome}` : d.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Filtro de Touro (AND) */}
          {showFiltroTouro && (
            <div className="min-w-40">
              <Label className="text-xs mb-1 block">Touro</Label>
              <Select
                value={filtroTouro || "_todos"}
                onValueChange={(v) => setFiltroTouro(v === "_todos" ? "" : (v ?? ""))}
              >
                <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_todos">Todos</SelectItem>
                  {touros.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.rgd ? `${t.rgd} — ${t.nome}` : t.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Autocomplete entidade específica */}
          {showAutocomplete && (
            <div className="relative min-w-56 flex-1" ref={dropRef}>
              <Label className="text-xs mb-1 block">{labels[tipo] ?? "Entidade"} específ.</Label>
              <Input
                placeholder="Digite RGD ou nome..."
                value={busca}
                disabled={!tipo}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setEntidadeId("");
                  calcDropStyle();
                  setDropOpen(true);
                }}
                onFocus={() => { calcDropStyle(); setDropOpen(true); }}
                className="h-9 text-sm"
              />
            </div>
          )}

          {/* Partida */}
          {showPartidaFilter && (
            <div className="min-w-36">
              <Label className="text-xs mb-1 block">Partida</Label>
              <Select value={partida || "_todas"} onValueChange={(v) => setPartida(v === "_todas" ? "" : (v ?? ""))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Todas" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_todas">Todas</SelectItem>
                  {partidasParaTouro.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Datas */}
          <div className="min-w-36">
            <Label className="text-xs mb-1 block">De</Label>
            <Input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="h-9 text-sm" />
          </div>
          <div className="min-w-36">
            <Label className="text-xs mb-1 block">Até</Label>
            <Input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="h-9 text-sm" />
          </div>

          {/* Modo */}
          <div className="min-w-36">
            <Label className="text-xs mb-1 block">Modo</Label>
            <Select value={modo || "producao"} onValueChange={(v: string | null) => setModo(v === "producao" ? "" : (v ?? ""))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="producao">Produção Total</SelectItem>
                <SelectItem value="clivagem">Clivagem</SelectItem>
                <SelectItem value="previa">Prévia (D5/D6)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Ações */}
          <div className="flex items-end gap-2">
            <Button onClick={buscar} disabled={!canBuscar}>
              <Search size={14} className="mr-2" />Buscar
            </Button>
            {temFiltrosAtivos && (
              <Button variant="outline" onClick={limpar} title="Limpar filtros" className="gap-1.5">
                <X size={13} />Limpar
              </Button>
            )}
          </div>
        </div>
      </CardContent>

      {/* Dropdown via portal */}
      {mounted && dropOpen && (sugestoes.length > 0 || busca.trim().length > 0) && createPortal(
        <div
          ref={portalRef}
          style={dropStyle}
          className="overflow-y-auto rounded-md border border-slate-200 bg-white shadow-xl"
        >
          {sugestoes.length > 0 ? (
            sugestoes.map((s) => (
              <div
                key={s.id}
                onMouseDown={(e) => { e.preventDefault(); selecionarEntidade(s.id, s.nome); }}
                className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-slate-100 ${entidadeId === s.id ? "bg-blue-50 font-medium text-blue-700" : ""}`}
              >
                {s.nome}
              </div>
            ))
          ) : (
            <div className="px-3 py-2.5 text-sm text-slate-400">Nenhum resultado para &quot;{busca}&quot;</div>
          )}
        </div>,
        document.body
      )}
    </Card>
  );
}
