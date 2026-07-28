"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
type Dado = { mes: string; recebido: number; aReceber: number };

type Props = { dados: Dado[] };

type TooltipEntry = { dataKey?: string; name?: string; value?: number; color?: string };
type TooltipBRLProps = { active?: boolean; payload?: TooltipEntry[]; label?: string };

function TooltipBRL({ active, payload, label }: TooltipBRLProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded border bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey ?? p.name} style={{ color: p.color }}>
          {p.name}:{" "}
          {(p.value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </p>
      ))}
    </div>
  );
}

export function GraficoFaturamento({ dados }: Props) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={dados} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `R$${(v / 1000).toFixed(0)}k`} />
        <Tooltip content={<TooltipBRL />} />
        <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="recebido" name="Recebido" stackId="a" fill="#10b981" />
        <Bar dataKey="aReceber" name="A Receber" stackId="a" fill="#93c5fd" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
