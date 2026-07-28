"use client";

import { useRouter } from "next/navigation";

interface Props {
  atual: string;
}

export function FiltroDre({ atual }: Props) {
  const router = useRouter();

  return (
    <select
      value={atual}
      onChange={(e) => router.push(`/dre?meses=${e.target.value}`)}
      className="rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <option value="6">Últimos 6 meses</option>
      <option value="12">Últimos 12 meses</option>
      <option value="24">Últimos 24 meses</option>
    </select>
  );
}
