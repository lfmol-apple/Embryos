import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { BtnPrint } from "@/components/btn-print";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Progene PIVE",
  description: "Sistema de gestão de produção in vitro de embriões — Progene Reprodução Bovina",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${geist.className} antialiased bg-slate-50`} suppressHydrationWarning>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 min-w-0 pt-14 md:pt-0 p-4 md:p-6 overflow-auto print:p-0">
            {children}
          </main>
        </div>
        <BtnPrint />
      </body>
    </html>
  );
}
