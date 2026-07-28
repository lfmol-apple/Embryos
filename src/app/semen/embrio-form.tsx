"use client";

import { useState } from "react";
import { criarEmbriaoCriopreservado } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Snowflake } from "lucide-react";

type SessaoInfo = {
  id: number;
  label: string;
};

type Props = { sessoes: SessaoInfo[] };

export function EmbrioForm({ sessoes }: Props) {
  const [open, setOpen] = useState(false);
  const [sessaoId, setSessaoId] = useState("");
  const [tipo, setTipo] = useState("VT");

  async function handleSubmit(fd: FormData) {
    fd.set("sessaoId", sessaoId);
    fd.set("tipo", tipo);
    await criarEmbriaoCriopreservado(fd);
    setOpen(false);
    setSessaoId("");
    setTipo("VT");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <Snowflake size={16} className="mr-1" /> Registrar Embrião Criopreservado
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Embrião Criopreservado</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Label>Sessão OPU de Origem</Label>
            <Select value={sessaoId} onValueChange={(v) => setSessaoId(v ?? "")} required>
              <SelectTrigger><SelectValue placeholder="Selecione a sessão" /></SelectTrigger>
              <SelectContent>
                {sessoes.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Label>Identificação da Palheta</Label>
            <Input name="palheta" placeholder="Ex: DONA-TOURO-001" required />
          </div>

          <div>
            <Label>Nº de Embriões na Palheta</Label>
            <Input type="number" name="numEmbrioes" min={1} required defaultValue={1} />
          </div>

          <div>
            <Label>Modalidade</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v ?? "VT")} required>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="VT">VT — Vitrificado</SelectItem>
                <SelectItem value="DT">DT — Direto Transfer.</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Botijão</Label>
            <Input name="botijao" placeholder="Ex: Botijão 2" required />
          </div>

          <div>
            <Label>Caneco</Label>
            <Input name="caneco" placeholder="Ex: Caneco 1" required />
          </div>

          <div>
            <Label>Rack</Label>
            <Input name="rack" placeholder="Ex: Rack B" required />
          </div>

          <div className="col-span-2">
            <Label>Observações</Label>
            <Input name="observacoes" placeholder="Grau, estágio, etc..." />
          </div>

          <div className="col-span-2 flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
