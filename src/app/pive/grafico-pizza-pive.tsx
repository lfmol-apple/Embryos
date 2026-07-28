"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const CORES = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

type SessaoSerializada = {
  te: number;
  vt: number;
  dt: number;
  clienteNome: string;
  doadoraNome: string;
};

type Dimensao = "destino" | "cliente" | "doadora";

interface Props {
  sessoes: SessaoSerializada[];
}

export function GraficoPizzaPive({ sessoes }: Props) {
  const [dimensao, setDimensao] = useState<Dimensao>("destino");

  const dados = (() => {
    if (dimensao === "destino") {
      return [
        { name: "TE (Fresco)", value: sessoes.reduce((s, x) => s + x.te, 0) },
        { name: "VT (Vitrificado)", value: sessoes.reduce((s, x) => s + x.vt, 0) },
        { name: "DT (Descongelado)", value: sessoes.reduce((s, x) => s + x.dt, 0) },
      ].filter((d) => d.value > 0);
    }

    const map = new Map<string, number>();
    for (const s of sessoes) {
      const key = dimensao === "cliente" ? s.clienteNome : s.doadoraNome;
      const total = s.te + s.vt + s.dt;
      map.set(key, (map.get(key) ?? 0) + total);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  })();

  return (
    <div>
      <div className="mb-3">
        <select
          value={dimensao}
          onChange={(e) => setDimensao(e.target.value as Dimensao)}
          className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-green-600"
        >
          <option value="destino">Por destino (TE/VT/DT)</option>
          <option value="cliente">Por cliente</option>
          <option value="doadora">Por doadora</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={dados}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={75}
            label={({ name, value }) => `${name}: ${value}`}
          >
            {dados.map((_, i) => (
              <Cell key={i} fill={CORES[i % CORES.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
