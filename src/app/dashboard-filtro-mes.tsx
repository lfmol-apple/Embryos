"use client";

import { useRouter } from "next/navigation";
import { format, subMonths, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Props {
  mesAtual: string;
}

export function DashboardFiltroMes({ mesAtual }: Props) {
  const router = useRouter();

  const opcoes: { value: string; label: string }[] = [];
  const base = startOfMonth(new Date());
  for (let i = 0; i < 12; i++) {
    const d = subMonths(base, i);
    opcoes.push({
      value: format(d, "yyyy-MM"),
      label: format(d, "MMM/yyyy", { locale: ptBR }),
    });
  }

  return (
    <select
      value={mesAtual}
      onChange={(e) => router.push(`?mes=${e.target.value}`)}
      className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-500 capitalize"
    >
      {opcoes.map((o) => (
        <option key={o.value} value={o.value} className="capitalize">
          {o.label}
        </option>
      ))}
    </select>
  );
}
