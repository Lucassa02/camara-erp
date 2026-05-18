"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  DollarSign,
  FolderKanban,
  Receipt,
  Truck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarraProgresso,
  StatusProjetoBadge,
} from "@/interface/components/status-badge";
import { StatCard } from "@/interface/components/stat-card";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { projetos, toProjetoResumo } from "@/infrastructure/mock-data/projetos";
import { maquinasPesadas } from "@/infrastructure/mock-data/maquinas";
import { requisicoes } from "@/infrastructure/mock-data/requisicoes";
import { notasFiscais } from "@/infrastructure/mock-data/notas-fiscais";
import { servicos } from "@/infrastructure/mock-data/servicos";
import { atividades } from "@/infrastructure/mock-data/atividades";
import { TimelineAtividade } from "@/interface/components/timeline-atividade";
import { formatMoeda, formatNumero } from "@/shared/format";
import { GraficoCustosProjeto } from "./_components/grafico-custos";
import { GraficoOperacao } from "./_components/grafico-operacao";
import { GraficoTendenciaFinanceira } from "./_components/grafico-tendencia";
import { GraficoTiposNF } from "./_components/grafico-tipos-nf";
import { Download } from "lucide-react";
import { gerarRelatorioMargemProjetos } from "@/shared/pdf-generators";

export default function AdminDashboardPage() {
  const ativos = projetos.filter((p) => p.status === "EM_ANDAMENTO");
  const concluidos = projetos.filter((p) => p.status === "CONCLUIDO");
  const planejados = projetos.filter((p) => p.status === "PLANEJADO");
  const totalOrcado = ativos.reduce((acc, p) => acc + p.orcamento, 0);
  const totalGasto = ativos.reduce((acc, p) => acc + p.custoRealizado, 0);
  const totalNF = notasFiscais.reduce((acc, n) => acc + n.valor, 0);
  const reqsPendentes = requisicoes.filter((r) => r.status === "PENDENTE").length;
  const operando = maquinasPesadas.filter((m) => m.status === "EM_OPERACAO").length;
  const manutencao = maquinasPesadas.filter((m) => m.status === "EM_MANUTENCAO").length;
  const servicosAtivos = servicos.filter((s) => s.status === "EM_ANDAMENTO").length;

  const resumos = ativos.map(toProjetoResumo).sort((a, b) => b.percentualGasto - a.percentualGasto);

  return (
    <PageContainer>
      <PageHeader
        titulo="Visão geral"
        descricao="Resumo financeiro e operacional dos projetos em execução."
        acoes={
          <>
            <Button
              variant="outline"
              onClick={() => gerarRelatorioMargemProjetos()}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Relatório</span>
            </Button>
            <Button asChild>
              <Link href="/admin/projetos">
                <FolderKanban className="h-4 w-4" />
                <span className="hidden sm:inline">Ver projetos</span>
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          titulo="Orçado em andamento"
          valor={formatMoeda(totalOrcado)}
          hint={`${ativos.length} projeto(s) ativos`}
          icone={DollarSign}
          acento="azul"
          tendencia={{ valor: 8.4, rotulo: "vs. último mês" }}
        />
        <StatCard
          titulo="Custo realizado"
          valor={formatMoeda(totalGasto)}
          hint={`${((totalGasto / totalOrcado) * 100).toFixed(1)}% do orçamento`}
          icone={Activity}
          acento="ambar"
        />
        <StatCard
          titulo="Máquinas em campo"
          valor={`${operando}/${maquinasPesadas.length}`}
          hint={`${manutencao} em manutenção`}
          icone={Truck}
          acento="verde"
        />
        <StatCard
          titulo="Requisições pendentes"
          valor={String(reqsPendentes)}
          hint="aguardando almoxarifado"
          icone={ClipboardList}
          acento="vermelho"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Custo por projeto em andamento</CardTitle>
              <CardDescription>
                Comparativo entre orçamento previsto e custo realizado.
              </CardDescription>
            </div>
            <Link
              href="/admin/projetos"
              className="text-xs text-primary hover:underline inline-flex items-center gap-1"
            >
              Detalhar <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <GraficoCustosProjeto
              data={ativos.map((p) => ({
                nome: p.codigo,
                Orçado: p.orcamento,
                Realizado: p.custoRealizado,
              }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Operação hoje</CardTitle>
            <CardDescription>Distribuição de status da frota.</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoOperacao />
            <Separator className="my-4" />
            <div className="space-y-2.5 text-sm">
              <LinhaResumo
                rotulo="Serviços em curso"
                valor={String(servicosAtivos)}
                icone={Activity}
              />
              <LinhaResumo
                rotulo="Notas fiscais (mês)"
                valor={formatMoeda(totalNF)}
                icone={Receipt}
              />
              <LinhaResumo
                rotulo="Operários ativos"
                valor="3"
                icone={Users}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tendência financeira</CardTitle>
            <CardDescription>
              Receita estimada vs custo realizado nos últimos 5 meses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoTendenciaFinanceira />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Despesas por tipo</CardTitle>
            <CardDescription>
              Composição das NFs lançadas no mês.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoTiposNF />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Projetos em andamento</CardTitle>
              <CardDescription>
                Ordenados por consumo de orçamento. Verde &lt; 85% • Amarelo 85-100% • Vermelho &gt; 100%.
              </CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/admin/projetos">Ver todos</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Projeto</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Realizado</TableHead>
                  <TableHead className="w-[140px]">Consumo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {resumos.map((p) => (
                  <TableRow key={p.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="font-medium leading-tight">{p.nome}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.codigo} · {p.endereco.municipio}/{p.endereco.uf}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{p.clienteNome}</TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {formatMoeda(p.custoRealizado)}
                      <div className="text-[10px] text-muted-foreground">
                        de {formatMoeda(p.orcamento)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-xs">
                          <span className="tabular-nums">{p.percentualGasto.toFixed(0)}%</span>
                          <span className="text-muted-foreground">{formatNumero(p.horasMaquinaTotais)}h</span>
                        </div>
                        <BarraProgresso percentual={p.percentualGasto} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusProjetoBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/projetos/${p.id}`}>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividade recente</CardTitle>
            <CardDescription>Últimas ações registradas no sistema.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimelineAtividade
              atividades={atividades
                .slice()
                .sort((a, b) => b.ocorridoEm.localeCompare(a.ocorridoEm))
                .slice(0, 7)}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 mt-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Planejados</CardTitle>
            <CardDescription>Aguardando início.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tabular-nums">
              {planejados.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Concluídos no ano</CardTitle>
            <CardDescription>Entregues e auditados.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tabular-nums">
              {concluidos.length}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Atenção
            </CardTitle>
            <CardDescription>
              {reqsPendentes} requisição(ões) pendentes — material parado pode atrasar projetos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" asChild>
              <Link href="/almoxarifado/requisicoes">Revisar agora</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}

function LinhaResumo({
  rotulo,
  valor,
  icone: Icone,
}: {
  rotulo: string;
  valor: string;
  icone: typeof Activity;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icone className="h-4 w-4" />
        <span>{rotulo}</span>
      </div>
      <span className="font-medium tabular-nums">{valor}</span>
    </div>
  );
}
