"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DadoMes {
  mes: string;
  receita: number;
  despesa: number;
  resultado: number;
}

interface Props {
  dados: DadoMes[];
}

interface DotEntry {
  cx?: number;
  cy?: number;
  value?: number;
  index?: number;
}

function DotResultado(entry: DotEntry) {
  const { cx, cy, value } = entry;
  if (cx === undefined || cy === undefined) return null;
  const cor = (value ?? 0) >= 0 ? "#10b981" : "#ef4444";
  return <circle cx={cx} cy={cy} r={4} fill={cor} stroke={cor} />;
}

export function GraficoDre({ dados }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={dados}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          formatter={(v) =>
            typeof v === "number"
              ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
              : String(v)
          }
        />
        <Legend />
        <Bar dataKey="receita" name="Receita" fill="#3b82f6" />
        <Bar dataKey="despesa" name="Despesas" fill="#ef4444" />
        <Line
          type="monotone"
          dataKey="resultado"
          name="Resultado"
          stroke="#10b981"
          strokeWidth={2}
          dot={(entry: DotEntry) => <DotResultado key={entry.index} {...entry} />}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
