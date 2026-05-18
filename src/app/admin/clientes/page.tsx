"use client";

import { useState } from "react";
import { Building2, Mail, MapPin, Phone, Plus, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { clientes } from "@/infrastructure/mock-data/clientes";
import { projetos } from "@/infrastructure/mock-data/projetos";

const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB",
  "PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

export default function ClientesPage() {
  const [novoOpen, setNovoOpen] = useState(false);
  return (
    <PageContainer>
      <PageHeader
        titulo="Clientes"
        descricao="Cadastro dos contratantes dos serviços executados pela Câmara."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo cliente
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clientes.map((c) => {
          const projetosDoCliente = projetos.filter((p) => p.clienteId === c.id);
          return (
            <Card key={c.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {c.tipoDocumento}
                    </div>
                    <div className="font-semibold text-sm truncate">{c.nome}</div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {c.documento}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {projetosDoCliente.length} projeto(s)
                  </Badge>
                </div>
                <div className="space-y-1.5 text-xs">
                  <Linha2 icone={User} valor={c.contato} />
                  <Linha2 icone={Phone} valor={c.telefone} />
                  {c.email && <Linha2 icone={Mail} valor={c.email} />}
                  <Linha2 icone={MapPin} valor={`${c.endereco.municipio}/${c.endereco.uf}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DialogNovoCliente open={novoOpen} onClose={() => setNovoOpen(false)} />
    </PageContainer>
  );
}

function Linha2({ icone: Icone, valor }: { icone: typeof User; valor: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icone className="h-3 w-3" />
      <span className="text-foreground">{valor}</span>
    </div>
  );
}

function DialogNovoCliente({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [nome, setNome] = useState("");
  const [tipoDoc, setTipoDoc] = useState<"CPF" | "CNPJ">("CNPJ");
  const [documento, setDocumento] = useState("");
  const [contato, setContato] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [uf, setUf] = useState("PB");

  function reset() {
    setNome("");
    setTipoDoc("CNPJ");
    setDocumento("");
    setContato("");
    setTelefone("");
    setEmail("");
    setMunicipio("");
    setUf("PB");
  }

  function salvar() {
    if (!nome || !documento || !telefone) {
      toast.error("Preencha nome, documento e telefone.");
      return;
    }
    toast.success(`Cliente ${nome} cadastrado.`);
    reset();
    onClose();
  }

  return (
    <EntityFormDialog
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      onSubmit={salvar}
      titulo="Cadastrar cliente"
      descricao="Pessoa física ou jurídica contratante dos serviços."
      icone={<Building2 className="h-5 w-5" />}
      size="lg"
      textoSalvar="Cadastrar cliente"
    >
      <Campo rotulo="Razão social / Nome" htmlFor="cl-nome" obrigatorio>
        <Input
          id="cl-nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex: Prefeitura Municipal de Sapé"
        />
      </Campo>
      <Linha cols={2}>
        <Campo rotulo="Tipo de documento" obrigatorio>
          <Select
            value={tipoDoc}
            onValueChange={(v) => setTipoDoc((v ?? "CNPJ") as "CPF" | "CNPJ")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CNPJ">CNPJ</SelectItem>
              <SelectItem value="CPF">CPF</SelectItem>
            </SelectContent>
          </Select>
        </Campo>
        <Campo rotulo={tipoDoc} htmlFor="cl-doc" obrigatorio>
          <Input
            id="cl-doc"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            placeholder={tipoDoc === "CNPJ" ? "00.000.000/0000-00" : "000.000.000-00"}
          />
        </Campo>
      </Linha>
      <Linha cols={2}>
        <Campo rotulo="Pessoa de contato" htmlFor="cl-pess">
          <Input
            id="cl-pess"
            value={contato}
            onChange={(e) => setContato(e.target.value)}
            placeholder="Ex: Eng. Marcos Vinicius"
          />
        </Campo>
        <Campo rotulo="Telefone" htmlFor="cl-tel" obrigatorio>
          <Input
            id="cl-tel"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="(83) 99999-9999"
          />
        </Campo>
      </Linha>
      <Campo rotulo="E-mail" htmlFor="cl-email">
        <Input
          id="cl-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contato@empresa.com.br"
        />
      </Campo>
      <Linha cols={3}>
        <Campo
          rotulo="Município"
          htmlFor="cl-mun"
          obrigatorio
          className="sm:col-span-2"
        >
          <Input
            id="cl-mun"
            value={municipio}
            onChange={(e) => setMunicipio(e.target.value)}
            placeholder="Ex: João Pessoa"
          />
        </Campo>
        <Campo rotulo="UF" obrigatorio>
          <Select value={uf} onValueChange={(v) => setUf(v ?? "PB")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UFS.map((u) => (
                <SelectItem key={u} value={u}>
                  {u}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
      </Linha>
    </EntityFormDialog>
  );
}
