"use client";

interface Props {
  viaveis: number;
  civ: number;
  produzidos: number;
  faturavel: number;
}

interface EtapaProps {
  label: string;
  valor: number;
  total: number;
  cor: string;
}

function Etapa({ label, valor, total, cor }: EtapaProps) {
  const pct = total > 0 ? (valor / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 text-xs text-slate-500 text-right shrink-0">{label}</span>
      <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
        <div
          className={`h-full rounded-full ${cor} transition-all`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <span className="w-28 text-xs text-slate-700 font-medium shrink-0">
        {valor} <span className="text-slate-400">({pct.toFixed(1)}%)</span>
      </span>
    </div>
  );
}

export function DashboardFunil({ viaveis, civ, produzidos, faturavel }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Etapa label="Oóc. Viáveis" valor={viaveis} total={viaveis} cor="bg-green-200" />
      <Etapa label="CIV" valor={civ} total={viaveis} cor="bg-green-400" />
      <Etapa label="Produzidos" valor={produzidos} total={viaveis} cor="bg-green-600" />
      <Etapa label="Faturáveis" valor={faturavel} total={viaveis} cor="bg-green-800" />
    </div>
  );
}
