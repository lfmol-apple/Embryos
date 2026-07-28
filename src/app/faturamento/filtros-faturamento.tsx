"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { Cliente } from "@/generated/prisma";

type Props = {
  clientes: Cliente[];
  defaults: {
    clienteId: string;
    produto: string;
    status: string;
    de: string;
    ate: string;
    q: string;
  };
};

const EMPTY = "__all__";

export function FiltrosFaturamento({ clientes, defaults }: Props) {
  const router     = useRouter();
  const [, start]  = useTransition();

  function buildParams(overrides: Partial<typeof defaults>): string {
    const merged = { ...defaults, ...overrides };
    const p = new URLSearchParams();
    if (merged.clienteId && merged.clienteId !== EMPTY) p.set("clienteId", merged.clienteId);
    if (merged.produto   && merged.produto   !== EMPTY) p.set("produto",   merged.produto);
    if (merged.status    && merged.status    !== EMPTY) p.set("status",    merged.status);
    if (merged.de)  p.set("de",  merged.de);
    if (merged.ate) p.set("ate", merged.ate);
    if (merged.q)   p.set("q",   merged.q);
    const qs = p.toString();
    return qs ? `/faturamento?${qs}` : "/faturamento";
  }

  function nav(overrides: Partial<typeof defaults>) {
    start(() => router.push(buildParams(overrides)));
  }

  function handleDate(e: React.ChangeEvent<HTMLInputElement>, key: "de" | "ate") {
    nav({ [key]: e.target.value });
  }

  function handleQ(e: React.ChangeEvent<HTMLInputElement>) {
    nav({ q: e.target.value });
  }

  return (
    <div className="flex flex-wrap items-end gap-3 mb-4">
      <div className="min-w-[10rem]">
        <Label className="text-xs mb-1 block">Cliente</Label>
        <Select
          value={defaults.clienteId || EMPTY}
          onValueChange={(v) => nav({ clienteId: (v ?? EMPTY) === EMPTY ? "" : (v ?? "") })}
        >
          <SelectTrigger className="w-full h-8 text-sm">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY}>Todos</SelectItem>
            {clientes.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-w-[8rem]">
        <Label className="text-xs mb-1 block">Produto</Label>
        <Select
          value={defaults.produto || EMPTY}
          onValueChange={(v) => nav({ produto: (v ?? EMPTY) === EMPTY ? "" : (v ?? "") })}
        >
          <SelectTrigger className="w-full h-8 text-sm">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY}>Todos</SelectItem>
            <SelectItem value="FRESCO">FRESCO</SelectItem>
            <SelectItem value="VT">VT</SelectItem>
            <SelectItem value="DT">DT</SelectItem>
            <SelectItem value="OUTRO">OUTRO</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="min-w-[8rem]">
        <Label className="text-xs mb-1 block">Status</Label>
        <Select
          value={defaults.status || EMPTY}
          onValueChange={(v) => nav({ status: (v ?? EMPTY) === EMPTY ? "" : (v ?? "") })}
        >
          <SelectTrigger className="w-full h-8 text-sm">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY}>Todos</SelectItem>
            <SelectItem value="A_VENCER">A Vencer</SelectItem>
            <SelectItem value="VENCIDO">Vencido</SelectItem>
            <SelectItem value="PAGO">Pago</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs mb-1 block">De</Label>
        <Input
          type="date"
          className="h-8 text-sm w-36"
          defaultValue={defaults.de}
          onChange={(e) => handleDate(e, "de")}
        />
      </div>

      <div>
        <Label className="text-xs mb-1 block">Até</Label>
        <Input
          type="date"
          className="h-8 text-sm w-36"
          defaultValue={defaults.ate}
          onChange={(e) => handleDate(e, "ate")}
        />
      </div>

      <div className="flex-1 min-w-[10rem]">
        <Label className="text-xs mb-1 block">Busca (fazenda)</Label>
        <Input
          type="text"
          className="h-8 text-sm"
          placeholder="Nome da fazenda..."
          defaultValue={defaults.q}
          onChange={handleQ}
        />
      </div>

      <Button
        variant="outline"
        size="sm"
        className="h-8"
        onClick={() => router.push("/faturamento")}
      >
        Limpar
      </Button>
    </div>
  );
}
