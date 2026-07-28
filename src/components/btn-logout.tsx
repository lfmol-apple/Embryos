"use client";

import { logoutAction } from "@/app/login/actions";
import { LogOut } from "lucide-react";

export function BtnLogout() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-all"
      >
        <LogOut size={15} />
        Sair
      </button>
    </form>
  );
}
