"use client";

import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

const CORES = ["#3b82f6", "#10b981", "#f59e0b"];

type BarrasDado = { data: string; produzidos: number; faturavel: number; taxa: number };
type PizzaDado  = { name: string; value: number };

interface Props {
  dados: BarrasDado[] | PizzaDado[];
  tipo: "barras" | "pizza";
}

export function GraficoPive({ dados, tipo }: Props) {
  if (tipo === "pizza") {
    const d = dados as PizzaDado[];
    return (
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={d} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
            {d.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  const d = dados as BarrasDado[];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={d}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="data" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 11 }} />
        <YAxis yAxisId="right" orientation="right" unit="%" domain={[0, 100]} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Bar yAxisId="left" dataKey="produzidos" name="Emb. Produzidos" fill="#3b82f6" />
        <Bar yAxisId="left" dataKey="faturavel" name="Faturável (TE+VT+DT)" fill="#10b981" />
        <Line yAxisId="right" type="monotone" dataKey="taxa" name="% Aprov." stroke="#f59e0b" strokeWidth={2} dot />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
