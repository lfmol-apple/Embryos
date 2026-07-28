"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { formatBRL } from "@/lib/format";

type DadoMes = { mes: string; [centroCusto: string]: number | string };

type Props = { dados: DadoMes[] };

const CENTROS_CONFIG: { key: string; label: string; cor: string }[] = [
  { key: "RH",           label: "RH",             cor: "#6366f1" },
  { key: "MEIOS",        label: "Meios de Cultura",cor: "#3b82f6" },
  { key: "DESCARTAVEIS", label: "Descartáveis",    cor: "#f59e0b" },
  { key: "ALUGUEL",      label: "Aluguel",         cor: "#10b981" },
  { key: "GASES",        label: "Gases",           cor: "#06b6d4" },
  { key: "OUTROS",       label: "Outros",          cor: "#94a3b8" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function tooltipFormatter(value: any): string {
  return formatBRL(typeof value === "number" ? value : 0);
}

export function GraficoDespesas({ dados }: Props) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={dados} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `R$${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={tooltipFormatter} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {CENTROS_CONFIG.map((c) => (
          <Bar key={c.key} dataKey={c.key} name={c.label} stackId="a" fill={c.cor} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
