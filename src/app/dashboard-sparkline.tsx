"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

interface Props {
  data: number[];
}

export function DashboardSparkline({ data }: Props) {
  const positivo = data.length >= 2 && data[data.length - 1] >= data[0];
  const cor = positivo ? "#10b981" : "#ef4444";
  const pontos = data.map((v, i) => ({ v, i }));

  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={pontos}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={cor}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
