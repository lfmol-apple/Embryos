"use client";

import { Printer } from "lucide-react";
import { usePathname } from "next/navigation";

export function BtnPrint() {
  const pathname = usePathname();
  if (pathname === "/login") return null;
  return (
    <button
      onClick={() => window.print()}
      title="Imprimir página"
      className="fixed bottom-5 right-5 z-40 p-3 rounded-full shadow-lg text-white transition-all hover:scale-110 print:hidden"
      style={{ background: "#1a5c1a" }}
    >
      <Printer size={18} />
    </button>
  );
}
