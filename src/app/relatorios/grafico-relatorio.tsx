"use client";

import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";

interface Dado {
  data: string;
  produzidos: number;
  faturavel: number;
  taxa: number;
}

interface Props {
  dados: Dado[];
}

export function GraficoRelatorio({ dados }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={dados}>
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
