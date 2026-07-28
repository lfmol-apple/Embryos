"use client";

import { logoutAction } from "@/app/login/actions";
import { LogOut } from "lucide-react";

export function BtnLogout() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="flex items-center gap-2 text-xs text-slate-500 hover:text-red-400 transition-colors w-full"
      >
        <LogOut size={13} />
        Sair
      </button>
    </form>
  );
}
