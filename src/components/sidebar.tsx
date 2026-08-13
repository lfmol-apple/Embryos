"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FlaskConical,
  ReceiptText,
  TrendingDown,
  BarChart3,
  BookUser,
  LayoutDashboard,
  LineChart,
  Menu,
  X,
  Snowflake,
  Building2,
} from "lucide-react";
import { BtnLogout } from "@/components/btn-logout";
import { cn } from "@/lib/utils";

const links = [
  { href: "/",                label: "Dashboard",      icon: LayoutDashboard },
  { href: "/pive",            label: "PIVE",           icon: FlaskConical },
  { href: "/semen",           label: "Sêmen / Criob.", icon: Snowflake },
  { href: "/relatorios",      label: "Relatórios",     icon: LineChart },
  { href: "/faturamento",     label: "Faturamento",    icon: ReceiptText },
  { href: "/despesas",        label: "Despesas",       icon: TrendingDown },
  { href: "/dre",             label: "DRE",            icon: BarChart3 },
  { href: "/cadastros",       label: "Cadastros",      icon: BookUser },
  { href: "/perfil",          label: "Minha Empresa",  icon: Building2 },
];

interface SidebarProps {
  logoPath?:       string;
  empresaNome?:    string;
  isAdmin?:        boolean;
  isEmpresaAdmin?: boolean;
  usuarioNome?:    string;
}

export function Sidebar({ logoPath, empresaNome, isAdmin, isEmpresaAdmin, usuarioNome }: SidebarProps = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Todos os hooks devem ser chamados antes de qualquer return condicional
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (pathname === "/login" || pathname === "/registro") return null;

  const nav = (
    <nav className="flex flex-col gap-0.5 px-3 flex-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
              active
                ? "bg-green-700/40 text-green-300 border border-green-600/30"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon size={15} className={active ? "text-green-400" : ""} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const inner = (
    <>
      {/* Logo do sistema EmbryOS — sempre */}
      <div className="px-4 mb-2">
        <img
          src="/logo-embryos.png"
          alt="EmbryOS"
          className="w-full rounded-lg"
        />
      </div>

      {/* Botão sair */}
      <div className="px-4 mb-3">
        <BtnLogout />
      </div>

      {/* Logo ou nome da empresa logada */}
      <div className="mx-3 mb-5 rounded-lg overflow-hidden min-h-14 flex items-center justify-center"
        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)" }}>
        {logoPath ? (
          <img
            src={logoPath}
            alt={empresaNome ?? "Empresa"}
            className="max-h-14 max-w-full object-contain p-2 rounded"
          />
        ) : (
          <p className="text-sm font-semibold text-white text-center px-3 py-2 leading-tight">
            {empresaNome ?? "Empresa"}
          </p>
        )}
      </div>

      {nav}

      <div className="px-5 mt-4 pt-4 flex flex-col gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <p className="text-xs text-slate-500 truncate">
          {usuarioNome ? `${usuarioNome} · Colaborador` : (empresaNome ?? "Sistema de Gestão")}
        </p>
        {isEmpresaAdmin && (
          <Link href="/usuarios" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
            👥 Gerenciar usuários
          </Link>
        )}
        {isAdmin && (
          <Link href="/admin/empresas" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
            ⚙ Gerenciar empresas
          </Link>
        )}
      </div>
    </>
  );

  const sidebarStyle = {
    background: "linear-gradient(180deg, #1a3a1a 0%, #0f2b0f 60%, #0a1f0a 100%)",
    borderRight: "1px solid rgba(255,255,255,0.07)",
  };

  return (
    <>
      {/* Botão hamburger — apenas mobile */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-3 left-3 z-50 p-2 rounded-lg text-white shadow-lg"
        style={{ background: "#1a3a1a" }}
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      {/* Backdrop — mobile */}
      {open && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar desktop — normal no flex */}
      <aside
        className="hidden md:flex w-52 lg:w-60 min-h-screen flex-col py-6 shrink-0 text-white print:hidden"
        style={sidebarStyle}
      >
        {inner}
      </aside>

      {/* Sidebar mobile — overlay deslizante */}
      <aside
        className={cn(
          "md:hidden fixed top-0 left-0 h-full z-50 flex flex-col py-6 text-white",
          "transition-transform duration-200 w-64",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        style={sidebarStyle}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 p-1.5 rounded-md text-white/50 hover:text-white"
          aria-label="Fechar menu"
        >
          <X size={18} />
        </button>
        {inner}
      </aside>
    </>
  );
}
