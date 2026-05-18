"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  Download,
  Gauge,
  MapPin,
  Pencil,
  Plus,
  Receipt,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Campo,
  EntityFormDialog,
  Linha,
} from "@/interface/components/entity-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  BarraProgresso,
  StatusProjetoBadge,
  StatusRequisicaoBadge,
  StatusServicoBadge,
} from "@/interface/components/status-badge";
import { StatCard } from "@/interface/components/stat-card";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { findCliente } from "@/infrastructure/mock-data/clientes";
import { findMaquinaPesada } from "@/infrastructure/mock-data/maquinas";
import { notasFiscais } from "@/infrastructure/mock-data/notas-fiscais";
import {
  findProjeto,
  toProjetoResumo,
} from "@/infrastructure/mock-data/projetos";
import { requisicoes, toRequisicaoResumo } from "@/infrastructure/mock-data/requisicoes";
import { servicos, toServicoResumo } from "@/infrastructure/mock-data/servicos";
import { findUsuario } from "@/infrastructure/mock-data/usuarios";
import {
  formatData,
  formatDataHora,
  formatMoeda,
  formatNumero,
} from "@/shared/format";
import {
  gerarPdfNotaFiscal,
  gerarPdfProjeto,
  gerarPdfRequisicao,
  gerarPdfServico,
} from "@/shared/pdf-generators";

export default function ProjetoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [editarOpen, setEditarOpen] = useState(false);
  const [custoOpen, setCustoOpen] = useState(false);
  const base = findProjeto(id);
  if (!base) notFound();

  const p = toProjetoResumo(base);
  const cliente = findCliente(p.clienteId);
  const responsavel = findUsuario(p.responsavelId);
  const maquinasAlocadas = p.maquinasAlocadasIds
    .map(findMaquinaPesada)
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const operariosAlocados = p.operariosAlocadosIds
    .map(findUsuario)
    .filter((u): u is NonNullable<typeof u> => Boolean(u));
  const servicosDoProjeto = servicos
    .filter((s) => s.projetoId === p.id)
    .map(toServicoResumo);
  const reqsDoProjeto = requisicoes
    .filter((r) => r.projetoId === p.id)
    .map(toRequisicaoResumo);
  const nfsDoProjeto = notasFiscais
    .filter((n) => n.projetoId === p.id);

  const totalPecas = reqsDoProjeto.reduce((acc, r) => acc + r.valorTotal, 0);
  const totalNF = nfsDoProjeto.reduce((acc, n) => acc + n.valor, 0);
  const totalHoras = servicosDoProjeto.reduce(
    (acc, s) => acc + (s.horasTrabalhadas ?? 0),
    0,
  );
  const custoMaoObra = totalHoras * 180;

  return (
    <PageContainer>
      <div className="mb-2">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/admin/projetos">
            <ArrowLeft className="h-4 w-4" />
            Voltar para projetos
          </Link>
        </Button>
      </div>

      <PageHeader
        titulo={p.nome}
        descricao={p.descricao}
        acoes={
          <>
            <Button variant="outline" onClick={() => gerarPdfProjeto(base)}>
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Baixar PDF</span>
            </Button>
            <Button variant="outline" onClick={() => setEditarOpen(true)}>
              <Pencil className="h-4 w-4" />
              <span className="hidden sm:inline">Editar</span>
            </Button>
            <Button onClick={() => setCustoOpen(true)}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Lançar custo</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 mb-6 -mt-2">
        <StatusProjetoBadge status={p.status} />
        <span className="text-sm text-muted-foreground font-mono">{p.codigo}</span>
        <Separator orientation="vertical" className="h-4" />
        <span className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {p.endereco.municipio}/{p.endereco.uf}
        </span>
        <Separator orientation="vertical" className="h-4" />
        <span className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {formatData(p.dataInicio)} — {formatData(p.dataPrevistaFim)}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          titulo="Orçamento"
          valor={formatMoeda(p.orcamento)}
          icone={DollarSign}
          acento="azul"
        />
        <StatCard
          titulo="Custo realizado"
          valor={formatMoeda(p.custoRealizado)}
          hint={`${p.percentualGasto.toFixed(0)}% do orçamento`}
          icone={Gauge}
          acento={p.percentualGasto > 85 ? "ambar" : "verde"}
        />
        <StatCard
          titulo="Horas-máquina"
          valor={formatNumero(totalHoras)}
          hint={`${servicosDoProjeto.length} serviço(s)`}
          icone={Clock}
        />
        <StatCard
          titulo="Notas fiscais"
          valor={formatMoeda(totalNF)}
          hint={`${nfsDoProjeto.length} documento(s)`}
          icone={Receipt}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Composição do custo realizado</CardTitle>
            <CardDescription>
              Categorização aproximada dos lançamentos registrados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <LinhaComposicao
                rotulo="Mão de obra (horas-máquina)"
                valor={custoMaoObra}
                total={p.custoRealizado}
                cor="bg-blue-500"
              />
              <LinhaComposicao
                rotulo="Peças e insumos do almoxarifado"
                valor={totalPecas}
                total={p.custoRealizado}
                cor="bg-emerald-500"
              />
              <LinhaComposicao
                rotulo="Notas fiscais (combustível, hospedagem etc.)"
                valor={totalNF}
                total={p.custoRealizado}
                cor="bg-amber-500"
              />
              <LinhaComposicao
                rotulo="Outros / não categorizado"
                valor={Math.max(
                  p.custoRealizado - custoMaoObra - totalPecas - totalNF,
                  0,
                )}
                total={p.custoRealizado}
                cor="bg-rose-500"
              />
            </div>
            <Separator className="my-5" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Saldo previsto</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatMoeda(p.orcamento - p.custoRealizado)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contrato</CardTitle>
            <CardDescription>Cliente e responsável.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <Info icone={Building2} rotulo="Cliente" valor={cliente?.nome ?? "—"} />
            <Info
              icone={Users}
              rotulo="Contato"
              valor={cliente?.contato ?? "—"}
              extra={cliente?.telefone}
            />
            <Info
              icone={Users}
              rotulo="Responsável interno"
              valor={responsavel?.nome ?? "—"}
              extra={responsavel?.email}
            />
            <Separator />
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Equipe alocada
              </div>
              <div className="space-y-1.5">
                {operariosAlocados.map((u) => (
                  <div key={u.id} className="flex items-center justify-between text-sm">
                    <span>{u.nome}</span>
                    <span className="text-xs text-muted-foreground">{u.telefone}</span>
                  </div>
                ))}
                {operariosAlocados.length === 0 && (
                  <span className="text-xs text-muted-foreground">Sem operários alocados.</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="servicos" className="w-full">
        <TabsList>
          <TabsTrigger value="servicos">
            Serviços ({servicosDoProjeto.length})
          </TabsTrigger>
          <TabsTrigger value="requisicoes">
            Requisições ({reqsDoProjeto.length})
          </TabsTrigger>
          <TabsTrigger value="notas-fiscais">
            Notas fiscais ({nfsDoProjeto.length})
          </TabsTrigger>
          <TabsTrigger value="recursos">
            Máquinas ({maquinasAlocadas.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="servicos" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Operário</TableHead>
                    <TableHead>Máquina</TableHead>
                    <TableHead>Início</TableHead>
                    <TableHead>Fim</TableHead>
                    <TableHead className="text-right">Horímetro</TableHead>
                    <TableHead className="text-right">Horas</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12">RDO</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {servicosDoProjeto.map((s) => {
                    const base = servicos.find((x) => x.id === s.id)!;
                    return (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.operarioNome}</TableCell>
                      <TableCell>
                        <span className="font-mono text-xs">{s.maquinaCodigo}</span>{" "}
                        <span className="text-muted-foreground text-xs">
                          {s.maquinaModelo}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDataHora(s.inicio)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {s.fim ? formatDataHora(s.fim) : "—"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs">
                        {formatNumero(s.horimetroInicial)}
                        {s.horimetroFinal != null && (
                          <> → {formatNumero(s.horimetroFinal)}</>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {s.horasTrabalhadas ?? "—"}
                      </TableCell>
                      <TableCell>
                        <StatusServicoBadge status={s.status} />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => gerarPdfServico(base)}
                          title="Baixar RDO em PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );})}
                  {servicosDoProjeto.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">
                        Nenhum serviço registrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requisicoes" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Itens</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12">PDF</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reqsDoProjeto.map((r) => {
                    const base = requisicoes.find((x) => x.id === r.id)!;
                    return (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.numero}</TableCell>
                      <TableCell className="font-medium">{r.solicitanteNome}</TableCell>
                      <TableCell className="text-sm">
                        {r.itens.length} item(ns)
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {formatMoeda(r.valorTotal)}
                      </TableCell>
                      <TableCell>
                        <StatusRequisicaoBadge status={r.status} />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => gerarPdfRequisicao(base)}
                          title="Baixar requisição em PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );})}
                  {reqsDoProjeto.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                        Nenhuma requisição.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notas-fiscais" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="w-12">PDF</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nfsDoProjeto.map((n) => (
                    <TableRow key={n.id}>
                      <TableCell className="font-mono text-xs">{n.numero}</TableCell>
                      <TableCell className="text-sm">{rotuloTipoNF(n.tipo)}</TableCell>
                      <TableCell className="text-sm">{n.fornecedor}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatData(n.data)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium">
                        {formatMoeda(n.valor)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => gerarPdfNotaFiscal(n)}
                          title="Baixar NF em PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {nfsDoProjeto.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                        Nenhuma NF lançada.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recursos" className="mt-4">
          <div className="grid gap-3 md:grid-cols-2">
            {maquinasAlocadas.map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center shrink-0">
                    <Truck className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono">{m.codigo}</span>
                      <span className="font-medium">{m.modelo}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {m.fabricante} · {m.ano}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 inline-flex items-center gap-1">
                      <Wrench className="h-3 w-3" />
                      Horímetro: {formatNumero(m.horimetroAtual)}h
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {maquinasAlocadas.length === 0 && (
              <Card>
                <CardContent className="text-center text-sm text-muted-foreground py-8">
                  Nenhuma máquina alocada.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <DialogEditarProjeto
        open={editarOpen}
        onClose={() => setEditarOpen(false)}
        nomeAtual={p.nome}
        descricaoAtual={p.descricao ?? ""}
        statusAtual={p.status}
        orcamentoAtual={p.orcamento}
        dataFimAtual={p.dataPrevistaFim}
      />
      <DialogLancarCusto
        open={custoOpen}
        onClose={() => setCustoOpen(false)}
        projetoCodigo={p.codigo}
      />
    </PageContainer>
  );
}

function DialogEditarProjeto({
  open,
  onClose,
  nomeAtual,
  descricaoAtual,
  statusAtual,
  orcamentoAtual,
  dataFimAtual,
}: {
  open: boolean;
  onClose: () => void;
  nomeAtual: string;
  descricaoAtual: string;
  statusAtual: string;
  orcamentoAtual: number;
  dataFimAtual: string;
}) {
  const [nome, setNome] = useState(nomeAtual);
  const [descricao, setDescricao] = useState(descricaoAtual);
  const [status, setStatus] = useState(statusAtual);
  const [orcamento, setOrcamento] = useState(String(orcamentoAtual));
  const [dataFim, setDataFim] = useState(dataFimAtual);

  function salvar() {
    if (!nome || !orcamento) {
      toast.error("Preencha nome e orçamento.");
      return;
    }
    toast.success("Projeto atualizado.");
    onClose();
  }

  return (
    <EntityFormDialog
      open={open}
      onClose={onClose}
      onSubmit={salvar}
      titulo="Editar projeto"
      icone={<Pencil className="h-5 w-5" />}
      size="lg"
      textoSalvar="Salvar alterações"
    >
      <Campo rotulo="Nome do projeto" htmlFor="ed-nome" obrigatorio>
        <Input
          id="ed-nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </Campo>
      <Campo rotulo="Descrição" htmlFor="ed-desc">
        <Textarea
          id="ed-desc"
          rows={3}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </Campo>
      <Linha cols={3}>
        <Campo rotulo="Status">
          <Select value={status} onValueChange={(v) => setStatus(v ?? statusAtual)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PLANEJADO">Planejado</SelectItem>
              <SelectItem value="EM_ANDAMENTO">Em andamento</SelectItem>
              <SelectItem value="PAUSADO">Pausado</SelectItem>
              <SelectItem value="CONCLUIDO">Concluído</SelectItem>
              <SelectItem value="CANCELADO">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </Campo>
        <Campo rotulo="Orçamento (R$)" htmlFor="ed-orc" obrigatorio>
          <Input
            id="ed-orc"
            type="number"
            inputMode="decimal"
            value={orcamento}
            onChange={(e) => setOrcamento(e.target.value)}
          />
        </Campo>
        <Campo rotulo="Previsão de fim" htmlFor="ed-df">
          <Input
            id="ed-df"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
          />
        </Campo>
      </Linha>
    </EntityFormDialog>
  );
}

function DialogLancarCusto({
  open,
  onClose,
  projetoCodigo,
}: {
  open: boolean;
  onClose: () => void;
  projetoCodigo: string;
}) {
  const [tipo, setTipo] = useState("MAO_OBRA");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [descricao, setDescricao] = useState("");

  function reset() {
    setTipo("MAO_OBRA");
    setValor("");
    setData(new Date().toISOString().slice(0, 10));
    setDescricao("");
  }

  function salvar() {
    if (!valor || !descricao) {
      toast.error("Preencha valor e descrição.");
      return;
    }
    toast.success(`Custo lançado em ${projetoCodigo}.`);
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
      titulo="Lançar custo manualmente"
      descricao={`Lançamento avulso vinculado ao projeto ${projetoCodigo}.`}
      icone={<DollarSign className="h-5 w-5" />}
      textoSalvar="Lançar custo"
    >
      <Linha cols={2}>
        <Campo rotulo="Tipo de custo">
          <Select value={tipo} onValueChange={(v) => setTipo(v ?? "MAO_OBRA")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MAO_OBRA">Mão de obra</SelectItem>
              <SelectItem value="PECA">Peça avulsa</SelectItem>
              <SelectItem value="COMBUSTIVEL">Combustível</SelectItem>
              <SelectItem value="LOCACAO">Locação de terceiros</SelectItem>
              <SelectItem value="OUTROS">Outros</SelectItem>
            </SelectContent>
          </Select>
        </Campo>
        <Campo rotulo="Valor (R$)" htmlFor="lc-val" obrigatorio>
          <Input
            id="lc-val"
            type="number"
            inputMode="decimal"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="0,00"
          />
        </Campo>
      </Linha>
      <Campo rotulo="Data do lançamento" htmlFor="lc-data">
        <Input
          id="lc-data"
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
        />
      </Campo>
      <Campo rotulo="Descrição" htmlFor="lc-desc" obrigatorio>
        <Textarea
          id="lc-desc"
          rows={3}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="O que foi gasto e por quê"
        />
      </Campo>
    </EntityFormDialog>
  );
}

function LinhaComposicao({
  rotulo,
  valor,
  total,
  cor,
}: {
  rotulo: string;
  valor: number;
  total: number;
  cor: string;
}) {
  const pct = total > 0 ? (valor / total) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-foreground">{rotulo}</span>
        <span className="tabular-nums font-medium">
          {formatMoeda(valor)}{" "}
          <span className="text-muted-foreground font-normal">({pct.toFixed(0)}%)</span>
        </span>
      </div>
      <BarraProgresso percentual={pct} />
      <div className="sr-only">{cor}</div>
    </div>
  );
}

function Info({
  icone: Icone,
  rotulo,
  valor,
  extra,
}: {
  icone: typeof Building2;
  rotulo: string;
  valor: string;
  extra?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icone className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {rotulo}
        </div>
        <div className="text-sm font-medium truncate">{valor}</div>
        {extra && (
          <div className="text-xs text-muted-foreground truncate">{extra}</div>
        )}
      </div>
    </div>
  );
}

function rotuloTipoNF(t: string): string {
  const map: Record<string, string> = {
    COMBUSTIVEL: "Combustível",
    HOSPEDAGEM: "Hospedagem",
    ALIMENTACAO: "Alimentação",
    PEDAGIO: "Pedágio",
    MANUTENCAO: "Manutenção",
    OUTROS: "Outros",
  };
  return map[t] ?? t;
}
