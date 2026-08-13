"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";
import { Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #0a1f0a 0%, #1a3a1a 50%, #0f2b0f 100%)",
      }}
    >
      {/* Card de login */}
      <div className="w-full max-w-sm">
        {/* Logo destaque */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-white rounded-2xl shadow-xl px-6 py-4 w-full">
            <img
              src="/logo-embryos.png"
              alt="EmbryOS — O Sistema Operacional da FIV Bovina"
              className="w-full h-auto"
            />
          </div>
        </div>

        {/* Form */}
        <div
          className="rounded-2xl p-6 shadow-2xl"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <h2 className="text-white font-semibold text-lg mb-5 text-center">
            Acesso ao Sistema
          </h2>

          <form action={action} className="flex flex-col gap-4">
            <div>
              <Label className="text-slate-300 text-sm mb-1.5 block">
                <User size={12} className="inline mr-1" />
                E-mail
              </Label>
              <Input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-green-400"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <Label className="text-slate-300 text-sm mb-1.5 block">
                <Lock size={12} className="inline mr-1" />
                Senha
              </Label>
              <Input
                name="senha"
                type="password"
                autoComplete="current-password"
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-green-400"
                placeholder="••••••••"
              />
            </div>

            {state?.error && (
              <p className="text-red-400 text-sm text-center bg-red-900/20 rounded-lg py-2 px-3">
                {state.error}
              </p>
            )}

            <Button
              type="submit"
              disabled={pending}
              className="mt-2 bg-green-700 hover:bg-green-600 text-white font-semibold py-2.5"
            >
              {pending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Acesso fornecido pelo administrador do sistema
        </p>
      </div>
    </div>
  );
}
