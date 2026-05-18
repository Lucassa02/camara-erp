"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, FolderPlus, MapPin, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  BarraProgresso,
  StatusProjetoBadge,
} from "@/interface/components/status-badge";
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
import { usuarios } from "@/infrastructure/mock-data/usuarios";
import { projetos, toProjetoResumo } from "@/infrastructure/mock-data/projetos";
import { formatData, formatMoeda } from "@/shared/format";
import type { StatusProjeto } from "@/domain/projeto/types";

const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB",
  "PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

export default function ProjetosPage() {
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<StatusProjeto | "TODOS">("TODOS");
  const [novoOpen, setNovoOpen] = useState(false);

  const lista = useMemo(() => {
    return projetos
      .map(toProjetoResumo)
      .filter((p) => {
        if (filtroStatus !== "TODOS" && p.status !== filtroStatus) return false;
        if (!busca) return true;
        const q = busca.toLowerCase();
        return (
          p.nome.toLowerCase().includes(q) ||
          p.codigo.toLowerCase().includes(q) ||
          p.clienteNome.toLowerCase().includes(q) ||
          p.endereco.municipio.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.dataInicio.localeCompare(a.dataInicio));
  }, [busca, filtroStatus]);

  return (
    <PageContainer>
      <PageHeader
        titulo="Projetos"
        descricao="Acompanhe o ciclo de vida e os custos de cada serviço contratado."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo projeto
          </Button>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, código, cliente ou município..."
              className="pl-9"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <Select
            value={filtroStatus}
            onValueChange={(v) => setFiltroStatus(v as StatusProjeto | "TODOS")}
          >
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos os status</SelectItem>
              <SelectItem value="EM_ANDAMENTO">Em andamento</SelectItem>
              <SelectItem value="PLANEJADO">Planejado</SelectItem>
              <SelectItem value="PAUSADO">Pausado</SelectItem>
              <SelectItem value="CONCLUIDO">Concluído</SelectItem>
              <SelectItem value="CANCELADO">Cancelado</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-xs text-muted-foreground">
            {lista.length} projeto(s)
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lista.map((p) => (
          <Card
            key={p.id}
            className="hover:border-primary/40 hover:shadow-sm transition-all"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground font-mono">
                    {p.codigo}
                  </div>
                  <CardTitle className="text-base leading-snug mt-1 truncate">
                    {p.nome}
                  </CardTitle>
                </div>
                <StatusProjetoBadge status={p.status} />
              </div>
              <CardDescription className="flex items-center gap-1.5 text-xs">
                <MapPin className="h-3 w-3" />
                {p.endereco.municipio}/{p.endereco.uf}
                <span className="mx-1">·</span>
                {p.clienteNome}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Orçado
                  </div>
                  <div className="text-sm font-semibold tabular-nums mt-0.5">
                    {formatMoeda(p.orcamento)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Realizado
                  </div>
                  <div className="text-sm font-semibold tabular-nums mt-0.5">
                    {formatMoeda(p.custoRealizado)}
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Consumo do orçamento</span>
                  <span className="font-medium tabular-nums">
                    {p.percentualGasto.toFixed(0)}%
                  </span>
                </div>
                <BarraProgresso percentual={p.percentualGasto} />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-border/60">
                <Stat label="Horas máq" valor={p.horasMaquinaTotais} />
                <Stat label="Itens" valor={p.itensConsumidos} />
                <Stat label="NFs" valor={p.notasFiscaisCount} />
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/60 pt-3">
              <span>
                Início {formatData(p.dataInicio)} · Prev. fim{" "}
                {formatData(p.dataPrevistaFim)}
              </span>
              <Button size="sm" variant="ghost" asChild>
                <Link href={`/admin/projetos/${p.id}`}>Detalhes</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <DialogNovoProjeto open={novoOpen} onClose={() => setNovoOpen(false)} />
    </PageContainer>
  );
}

function DialogNovoProjeto({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [codigo, setCodigo] = useState("");
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [clienteId, setClienteId] = useState("");
  const [responsavelId, setResponsavelId] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [uf, setUf] = useState("PB");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [orcamento, setOrcamento] = useState("");

  const admins = usuarios.filter((u) => u.perfil === "ADMIN" && u.ativo);

  function reset() {
    setCodigo("");
    setNome("");
    setDescricao("");
    setClienteId("");
    setResponsavelId("");
    setMunicipio("");
    setUf("PB");
    setDataInicio("");
    setDataFim("");
    setOrcamento("");
  }

  function salvar() {
    if (!codigo || !nome || !clienteId || !orcamento) {
      toast.error("Preencha código, nome, cliente e orçamento.");
      return;
    }
    toast.success(`Projeto ${codigo} criado e em planejamento.`);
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
      titulo="Novo projeto"
      descricao="Crie a estrutura para alocar recursos e consolidar custos."
      icone={<FolderPlus className="h-5 w-5" />}
      size="xl"
      textoSalvar="Criar projeto"
    >
      <Linha cols={3}>
        <Campo rotulo="Código" htmlFor="pj-cod" obrigatorio>
          <Input
            id="pj-cod"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="PRJ-2026-006"
          />
        </Campo>
        <Campo
          rotulo="Nome do projeto"
          htmlFor="pj-nome"
          obrigatorio
          className="sm:col-span-2"
        >
          <Input
            id="pj-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Terraplanagem Lote 18 — Sapé"
          />
        </Campo>
      </Linha>
      <Campo rotulo="Descrição" htmlFor="pj-desc">
        <Textarea
          id="pj-desc"
          rows={2}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Escopo do serviço, principais entregáveis..."
        />
      </Campo>
      <Linha cols={2}>
        <Campo rotulo="Cliente" obrigatorio>
          <Select
            value={clienteId}
            onValueChange={(v) => setClienteId(v ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o contratante" />
            </SelectTrigger>
            <SelectContent>
              {clientes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
        <Campo rotulo="Responsável interno">
          <Select
            value={responsavelId}
            onValueChange={(v) => setResponsavelId(v ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione um admin" />
            </SelectTrigger>
            <SelectContent>
              {admins.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Campo>
      </Linha>
      <Linha cols={3}>
        <Campo
          rotulo="Município"
          htmlFor="pj-mun"
          obrigatorio
          className="sm:col-span-2"
        >
          <Input
            id="pj-mun"
            value={municipio}
            onChange={(e) => setMunicipio(e.target.value)}
            placeholder="Ex: Sapé"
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
      <Linha cols={3}>
        <Campo rotulo="Data de início" htmlFor="pj-di">
          <Input
            id="pj-di"
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
          />
        </Campo>
        <Campo rotulo="Previsão de fim" htmlFor="pj-df">
          <Input
            id="pj-df"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
          />
        </Campo>
        <Campo rotulo="Orçamento (R$)" htmlFor="pj-orc" obrigatorio>
          <Input
            id="pj-orc"
            type="number"
            inputMode="decimal"
            value={orcamento}
            onChange={(e) => setOrcamento(e.target.value)}
            placeholder="100.000,00"
          />
        </Campo>
      </Linha>
      <div className="rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
        <strong className="text-foreground">Próximo passo:</strong> após criar, abra
        o projeto para alocar máquinas e operários, e libere o status para{" "}
        <em>Em andamento</em>.
      </div>
    </EntityFormDialog>
  );
}

function Stat({ label, valor }: { label: string; valor: number }) {
  return (
    <div>
      <div className="text-base font-semibold tabular-nums leading-none">
        {valor}
      </div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
        {label}
      </div>
    </div>
  );
}
