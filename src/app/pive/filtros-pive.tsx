"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Doadora, Touro, Cliente } from "@/generated/prisma";

interface Props {
  doadoras: Doadora[];
  touros: Touro[];
  clientes: Cliente[];
}

export function FiltrosPive({ doadoras, touros, clientes }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function push(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push("/pive?" + params.toString());
  }

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <Select
        value={searchParams.get("doadoraId") ?? ""}
        onValueChange={(v) => push("doadoraId", v === "_all" ? "" : (v ?? ""))}
      >
        <SelectTrigger className="w-44 h-8 text-xs">
          <SelectValue placeholder="Doadora" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">Todas as doadoras</SelectItem>
          {doadoras.map((d) => (
            <SelectItem key={d.id} value={String(d.id)}>
              {d.nome} ({d.raca})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("touroId") ?? ""}
        onValueChange={(v) => push("touroId", v === "_all" ? "" : (v ?? ""))}
      >
        <SelectTrigger className="w-44 h-8 text-xs">
          <SelectValue placeholder="Touro" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">Todos os touros</SelectItem>
          {touros.map((t) => (
            <SelectItem key={t.id} value={String(t.id)}>
              {t.nome} ({t.raca})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={searchParams.get("clienteId") ?? ""}
        onValueChange={(v) => push("clienteId", v === "_all" ? "" : (v ?? ""))}
      >
        <SelectTrigger className="w-40 h-8 text-xs">
          <SelectValue placeholder="Cliente" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">Todos os clientes</SelectItem>
          {clientes.map((c) => (
            <SelectItem key={c.id} value={String(c.id)}>
              {c.nome}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        type="date"
        className="w-36 h-8 text-xs"
        value={searchParams.get("de") ?? ""}
        onChange={(e) => push("de", e.target.value)}
        placeholder="De"
      />

      <Input
        type="date"
        className="w-36 h-8 text-xs"
        value={searchParams.get("ate") ?? ""}
        onChange={(e) => push("ate", e.target.value)}
        placeholder="Até"
      />

      <Button
        variant="outline"
        size="sm"
        className="h-8 text-xs"
        onClick={() => router.push("/pive")}
      >
        Limpar
      </Button>
    </div>
  );
}
