"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Defaults = {
  centroCusto: string;
  status: string;
  de: string;
  ate: string;
  q: string;
};

type Props = { defaults: Defaults };

const EMPTY = "__all__";

export function FiltrosDespesas({ defaults }: Props) {
  const router    = useRouter();
  const [, start] = useTransition();

  function buildParams(overrides: Partial<Defaults>): string {
    const merged = { ...defaults, ...overrides };
    const p = new URLSearchParams();
    if (merged.centroCusto && merged.centroCusto !== EMPTY) p.set("centroCusto", merged.centroCusto);
    if (merged.status      && merged.status      !== EMPTY) p.set("status",      merged.status);
    if (merged.de)  p.set("de",  merged.de);
    if (merged.ate) p.set("ate", merged.ate);
    if (merged.q)   p.set("q",   merged.q);
    const qs = p.toString();
    return qs ? `/despesas?${qs}` : "/despesas";
  }

  function nav(overrides: Partial<Defaults>) {
    start(() => router.push(buildParams(overrides)));
  }

  return (
    <div className="flex flex-wrap items-end gap-3 mb-4">
      <div className="min-w-[10rem]">
        <Label className="text-xs mb-1 block">Centro de Custo</Label>
        <Select
          value={defaults.centroCusto || EMPTY}
          onValueChange={(v) => nav({ centroCusto: (v ?? EMPTY) === EMPTY ? "" : (v ?? "") })}
        >
          <SelectTrigger className="w-full h-8 text-sm">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY}>Todos</SelectItem>
            <SelectItem value="RH">RH</SelectItem>
            <SelectItem value="MEIOS">Meios de Cultura</SelectItem>
            <SelectItem value="DESCARTAVEIS">Descartáveis</SelectItem>
            <SelectItem value="ALUGUEL">Aluguel</SelectItem>
            <SelectItem value="GASES">Gases</SelectItem>
            <SelectItem value="OUTROS">Outros</SelectItem>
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
            <SelectItem value="A_PAGAR">A Pagar</SelectItem>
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
          onChange={(e) => nav({ de: e.target.value })}
        />
      </div>

      <div>
        <Label className="text-xs mb-1 block">Até</Label>
        <Input
          type="date"
          className="h-8 text-sm w-36"
          defaultValue={defaults.ate}
          onChange={(e) => nav({ ate: e.target.value })}
        />
      </div>

      <div className="flex-1 min-w-[10rem]">
        <Label className="text-xs mb-1 block">Busca (motivo)</Label>
        <Input
          type="text"
          className="h-8 text-sm"
          placeholder="Descrição..."
          defaultValue={defaults.q}
          onChange={(e) => nav({ q: e.target.value })}
        />
      </div>

      <Button
        variant="outline"
        size="sm"
        className="h-8"
        onClick={() => router.push("/despesas")}
      >
        Limpar
      </Button>
    </div>
  );
}
