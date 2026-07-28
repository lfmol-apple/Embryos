"use client";

import { useActionState, useState, useRef } from "react";
import { atualizarPerfil } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Building2, Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface EmpresaData {
  nome: string;
  razaoSocial: string | null;
  cnpj: string | null;
  cpf: string | null;
  email: string;
  telefone: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  logoPath: string | null;
}

export function PerfilForm({ empresa }: { empresa: EmpresaData }) {
  const [state, action, pending] = useActionState(atualizarPerfil, null);

  const [cep,        setCep]        = useState(empresa.cep        ?? "");
  const [logradouro, setLogradouro] = useState(empresa.logradouro ?? "");
  const [bairro,     setBairro]     = useState(empresa.bairro     ?? "");
  const [cidade,     setCidade]     = useState(empresa.cidade     ?? "");
  const [uf,         setUf]         = useState(empresa.uf         ?? "");
  const [buscando,   setBuscando]   = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(empresa.logoPath ?? null);
  const logoRef = useRef<HTMLInputElement>(null);

  async function buscarCep(valor: string) {
    const limpo = valor.replace(/\D/g, "");
    if (limpo.length !== 8) return;
    setBuscando(true);
    try {
      const res  = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setLogradouro(data.logradouro ?? "");
        setBairro(data.bairro ?? "");
        setCidade(data.localidade ?? "");
        setUf(data.uf ?? "");
      }
    } catch {
      // ignora erros de rede
    } finally {
      setBuscando(false);
    }
  }

  function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLogoPreview(url);
  }

  const field = "flex flex-col gap-1.5";
  const row   = "grid grid-cols-1 md:grid-cols-2 gap-4";

  return (
    <form action={action} className="space-y-6">

      {state?.ok && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-green-700 text-sm">
          <CheckCircle2 size={16} /> Dados atualizados com sucesso!
        </div>
      )}
      {state?.error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      {/* Logo */}
      <div className="flex items-center gap-6">
        <div className="w-32 h-20 rounded-lg border bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
          {logoPreview
            ? <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-1" />
            : <Building2 size={32} className="text-slate-300" />
          }
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-slate-700">Logo da empresa</p>
          <p className="text-xs text-slate-500">PNG ou JPG, recomendado 400×200 px</p>
          <button
            type="button"
            onClick={() => logoRef.current?.click()}
            className="mt-1 inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700"
          >
            <Upload size={13} /> Trocar logo
          </button>
          <input
            ref={logoRef}
            type="file"
            name="logo"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={onLogoChange}
          />
        </div>
      </div>

      {/* Dados básicos */}
      <div className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Dados da Empresa</h2>

        <div className={row}>
          <div className={field}>
            <Label htmlFor="nome">Nome comercial *</Label>
            <Input id="nome" name="nome" required defaultValue={empresa.nome} />
          </div>
          <div className={field}>
            <Label htmlFor="razaoSocial">Razão social</Label>
            <Input id="razaoSocial" name="razaoSocial" defaultValue={empresa.razaoSocial ?? ""} />
          </div>
        </div>

        <div className={row}>
          <div className={field}>
            <Label htmlFor="cnpj">CNPJ</Label>
            <Input id="cnpj" name="cnpj" placeholder="00.000.000/0001-00" defaultValue={empresa.cnpj ?? ""} />
          </div>
          <div className={field}>
            <Label htmlFor="cpf">CPF (pessoa física)</Label>
            <Input id="cpf" name="cpf" placeholder="000.000.000-00" defaultValue={empresa.cpf ?? ""} />
          </div>
        </div>

        <div className={row}>
          <div className={field}>
            <Label htmlFor="email">E-mail de acesso *</Label>
            <Input id="email" name="email" type="email" required defaultValue={empresa.email} />
          </div>
          <div className={field}>
            <Label htmlFor="telefone">Telefone / WhatsApp</Label>
            <Input id="telefone" name="telefone" placeholder="(99) 99999-9999" defaultValue={empresa.telefone ?? ""} />
          </div>
        </div>
      </div>

      {/* Endereço */}
      <div className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Endereço</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={field}>
            <Label htmlFor="cep">CEP</Label>
            <div className="relative">
              <Input
                id="cep"
                name="cep"
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                onBlur={(e) => buscarCep(e.target.value)}
              />
              {buscando && (
                <Loader2 size={14} className="absolute right-2.5 top-2.5 animate-spin text-slate-400" />
              )}
            </div>
          </div>
          <div className={`${field} md:col-span-2`}>
            <Label htmlFor="logradouro">Logradouro</Label>
            <Input
              id="logradouro"
              name="logradouro"
              value={logradouro}
              onChange={(e) => setLogradouro(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={field}>
            <Label htmlFor="numero">Número</Label>
            <Input id="numero" name="numero" defaultValue={empresa.numero ?? ""} />
          </div>
          <div className={`${field} col-span-1 md:col-span-3`}>
            <Label htmlFor="complemento">Complemento</Label>
            <Input id="complemento" name="complemento" placeholder="Sala, andar, bloco..." defaultValue={empresa.complemento ?? ""} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={field}>
            <Label htmlFor="bairro">Bairro</Label>
            <Input
              id="bairro"
              name="bairro"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
            />
          </div>
          <div className={field}>
            <Label htmlFor="cidade">Cidade</Label>
            <Input
              id="cidade"
              name="cidade"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
            />
          </div>
          <div className={field}>
            <Label htmlFor="uf">UF</Label>
            <Input
              id="uf"
              name="uf"
              maxLength={2}
              placeholder="SP"
              value={uf}
              onChange={(e) => setUf(e.target.value.toUpperCase())}
              className="uppercase"
            />
          </div>
        </div>
      </div>

      {/* Alterar senha */}
      <div className="rounded-xl border bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Alterar Senha</h2>
        <p className="text-xs text-slate-500">Preencha apenas se quiser trocar a senha atual.</p>
        <div className={row}>
          <div className={field}>
            <Label htmlFor="novaSenha">Nova senha</Label>
            <Input id="novaSenha" name="novaSenha" type="password" autoComplete="new-password" />
          </div>
          <div className={field}>
            <Label htmlFor="confirmar">Confirmar nova senha</Label>
            <Input id="confirmar" name="confirmar" type="password" autoComplete="new-password" />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending} className="px-8">
          {pending ? <><Loader2 size={14} className="animate-spin mr-2" />Salvando...</> : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
