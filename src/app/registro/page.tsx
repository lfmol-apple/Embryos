"use client";

import { useActionState, useState } from "react";
import { registrarEmpresa } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function RegistroForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(registrarEmpresa, null);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [endereco, setEndereco] = useState({
    logradouro: "", bairro: "", cidade: "", uf: "",
  });

  if (params.get("ok") === "1") {
    return (
      <div className="text-center space-y-4">
        <div className="text-5xl">✅</div>
        <h2 className="text-white text-xl font-semibold">Solicitação enviada!</h2>
        <p className="text-slate-300 text-sm max-w-xs mx-auto">
          Seu cadastro foi recebido. Em breve nossa equipe ativará o seu acesso e enviará as credenciais por e-mail.
        </p>
        <a href="/login" className="inline-block mt-4 text-green-400 underline text-sm">Ir para o login</a>
      </div>
    );
  }

  async function buscarCep(cep: string) {
    const c = cep.replace(/\D/g, "");
    if (c.length !== 8) return;
    setBuscandoCep(true);
    try {
      const r = await fetch(`https://viacep.com.br/ws/${c}/json/`);
      const d = await r.json();
      if (!d.erro) {
        setEndereco({ logradouro: d.logradouro ?? "", bairro: d.bairro ?? "", cidade: d.localidade ?? "", uf: d.uf ?? "" });
      }
    } catch { /* ignore */ } finally {
      setBuscandoCep(false);
    }
  }

  const field = "bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-green-400 h-9";

  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Nome / Razão Social *</Label>
          <Input name="nome" required className={field} placeholder="Progene Reprodução Bovina" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Nome Fantasia</Label>
          <Input name="razaoSocial" className={field} placeholder="Progene" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">CNPJ</Label>
          <Input name="cnpj" className={field} placeholder="00.000.000/0001-00" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">CPF (pessoa física)</Label>
          <Input name="cpf" className={field} placeholder="000.000.000-00" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">E-mail *</Label>
          <Input name="email" type="email" required className={field} placeholder="contato@empresa.com.br" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Telefone</Label>
          <Input name="telefone" className={field} placeholder="(00) 00000-0000" />
        </div>
      </div>

      {/* Endereço com API de CEP */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Label className="text-slate-300 text-xs mb-1 block">CEP</Label>
          <Input
            name="cep"
            className={field}
            placeholder="00000-000"
            onBlur={(e) => buscarCep(e.target.value)}
          />
          {buscandoCep && <p className="text-xs text-slate-400 mt-0.5">Buscando...</p>}
        </div>
        <div className="col-span-2 md:col-span-3">
          <Label className="text-slate-300 text-xs mb-1 block">Logradouro</Label>
          <Input name="logradouro" className={field} value={endereco.logradouro} onChange={(e) => setEndereco((p) => ({ ...p, logradouro: e.target.value }))} placeholder="Rua / Av." />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Número</Label>
          <Input name="numero" className={field} placeholder="123" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Complemento</Label>
          <Input name="complemento" className={field} placeholder="Sala 1" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Bairro</Label>
          <Input name="bairro" className={field} value={endereco.bairro} onChange={(e) => setEndereco((p) => ({ ...p, bairro: e.target.value }))} placeholder="Centro" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Cidade</Label>
          <Input name="cidade" className={field} value={endereco.cidade} onChange={(e) => setEndereco((p) => ({ ...p, cidade: e.target.value }))} placeholder="São Paulo" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">UF</Label>
          <Input name="uf" maxLength={2} className={field} value={endereco.uf} onChange={(e) => setEndereco((p) => ({ ...p, uf: e.target.value }))} placeholder="SP" />
        </div>
      </div>

      {/* Logo */}
      <div>
        <Label className="text-slate-300 text-xs mb-1 block">Logo da empresa (PNG/JPG, opcional)</Label>
        <Input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className={`${field} file:text-slate-300 file:bg-transparent file:border-0 file:text-xs cursor-pointer`} />
      </div>

      {/* Senha */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Senha *</Label>
          <Input name="senha" type="password" required minLength={8} className={field} placeholder="mínimo 8 caracteres" />
        </div>
        <div>
          <Label className="text-slate-300 text-xs mb-1 block">Confirmar senha *</Label>
          <Input name="confirmar" type="password" required minLength={8} className={field} placeholder="repita a senha" />
        </div>
      </div>

      {state?.error && (
        <p className="text-red-400 text-sm text-center bg-red-900/20 rounded-lg py-2 px-3">{state.error}</p>
      )}

      <Button type="submit" disabled={pending} className="mt-2 bg-green-700 hover:bg-green-600 text-white font-semibold">
        {pending ? "Enviando..." : "Solicitar acesso"}
      </Button>

      <p className="text-center text-slate-500 text-xs">
        Já tem acesso?{" "}
        <a href="/login" className="text-green-400 underline">Fazer login</a>
      </p>
    </form>
  );
}

export default function RegistroPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #0a1f0a 0%, #1a3a1a 50%, #0f2b0f 100%)" }}
    >
      <div className="w-full max-w-2xl">
        <div className="flex flex-col items-center mb-6">
          <h1 className="text-white text-2xl font-bold">Embryos — Sistema de Gestão PIVE</h1>
          <p className="text-slate-400 text-sm mt-1">Solicite acesso para sua empresa</p>
        </div>

        <div
          className="rounded-2xl p-6 shadow-2xl"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <h2 className="text-white font-semibold text-base mb-4">Cadastro da Empresa</h2>
          <Suspense fallback={<div className="text-slate-400 text-sm">Carregando...</div>}>
            <RegistroForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
