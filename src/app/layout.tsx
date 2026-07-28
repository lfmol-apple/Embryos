import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { BtnPrint } from "@/components/btn-print";
import { getSession } from "@/lib/session";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Embryos — Gestão PIVE",
  description: "Sistema de gestão de produção in vitro de embriões bovinos",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="pt-BR">
      <body className={`${geist.className} antialiased bg-slate-50`} suppressHydrationWarning>
        <div className="flex min-h-screen">
          <Sidebar
            logoPath={session.logoPath}
            empresaNome={session.empresaNome}
            isAdmin={session.isAdmin}
            isEmpresaAdmin={session.isEmpresaAdmin}
            usuarioNome={session.usuarioNome}
          />
          <main className="flex-1 min-w-0 pt-14 md:pt-0 p-4 md:p-6 overflow-auto print:p-0">
            {children}
          </main>
        </div>
        <BtnPrint />
      </body>
    </html>
  );
}
