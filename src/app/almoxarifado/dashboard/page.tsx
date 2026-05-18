"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  ClipboardList,
  PackageSearch,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/interface/components/stat-card";
import { StatusRequisicaoBadge } from "@/interface/components/status-badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { pecas } from "@/infrastructure/mock-data/pecas";
import { maquinasLeves } from "@/infrastructure/mock-data/maquinas";
import {
  requisicoes,
  toRequisicaoResumo,
} from "@/infrastructure/mock-data/requisicoes";
import { formatDataHora, formatMoeda, formatNumero } from "@/shared/format";
import { gerarRelatorioConsumoAlmoxarifado } from "@/shared/pdf-generators";
import { Download } from "lucide-react";
import { GraficoCategorias } from "./_components/grafico-categorias";
import { GraficoTopConsumo } from "./_components/grafico-consumo";

export default function AlmoxDashboardPage() {
  const totalSKUs = pecas.length;
  const valorEstoque = pecas.reduce(
    (acc, p) => acc + p.estoque * p.custoUnitario,
    0,
  );
  const abaixoMin = pecas.filter((p) => p.estoque < p.estoqueMinimo);
  const pendentes = requisicoes
    .filter((r) => r.status === "PENDENTE")
    .map(toRequisicaoResumo)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const leveOperando = maquinasLeves.filter((m) => m.status === "EM_OPERACAO").length;

  return (
    <PageContainer>
      <PageHeader
        titulo="Almoxarifado"
        descricao="Operação diária de estoque, requisições e máquinas leves."
        acoes={
          <>
            <Button
              variant="outline"
              onClick={() => gerarRelatorioConsumoAlmoxarifado()}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Relatório</span>
            </Button>
            <Button asChild>
              <Link href="/almoxarifado/requisicoes">
                <ClipboardList className="h-4 w-4" />
                <span className="hidden sm:inline">Atender requisições</span>
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          titulo="SKUs cadastrados"
          valor={String(totalSKUs)}
          hint="peças no catálogo"
          icone={PackageSearch}
          acento="azul"
        />
        <StatCard
          titulo="Valor em estoque"
          valor={formatMoeda(valorEstoque)}
          hint="custo médio × quantidade"
          icone={Boxes}
          acento="verde"
        />
        <StatCard
          titulo="Abaixo do mínimo"
          valor={String(abaixoMin.length)}
          hint="exigem reposição"
          icone={AlertTriangle}
          acento={abaixoMin.length > 0 ? "vermelho" : "default"}
        />
        <StatCard
          titulo="Máquinas leves em uso"
          valor={`${leveOperando}/${maquinasLeves.length}`}
          hint="em campo"
          icone={Wrench}
          acento="ambar"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Valor em estoque por categoria</CardTitle>
            <CardDescription>
              Distribuição financeira do capital parado em peças.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoCategorias />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top peças consumidas</CardTitle>
            <CardDescription>Maior giro do período.</CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoTopConsumo />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5 mb-6">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Requisições pendentes</CardTitle>
              <CardDescription>Aguardando atendimento do almoxarifado.</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/almoxarifado/requisicoes">
                Ver todas <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Requisição</TableHead>
                  <TableHead>Projeto</TableHead>
                  <TableHead>Solicitante</TableHead>
                  <TableHead className="text-right">Itens</TableHead>
                  <TableHead>Aberta em</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendentes.slice(0, 5).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.numero}</TableCell>
                    <TableCell className="text-sm">{r.projetoNome}</TableCell>
                    <TableCell className="text-sm">{r.solicitanteNome}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.itens.length}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDataHora(r.criadoEm)}
                    </TableCell>
                    <TableCell>
                      <StatusRequisicaoBadge status={r.status} />
                    </TableCell>
                  </TableRow>
                ))}
                {pendentes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-6">
                      Nenhuma requisição pendente — bom trabalho!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Alerta de estoque mínimo</CardTitle>
            <CardDescription>
              Peças abaixo do nível recomendado de reposição.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {abaixoMin.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-md border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-muted-foreground">
                      {p.codigo}
                    </div>
                    <div className="text-sm font-medium leading-tight truncate">
                      {p.descricao}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-200 font-semibold tabular-nums">
                      {formatNumero(p.estoque)}/{formatNumero(p.estoqueMinimo)}
                    </Badge>
                    <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">
                      atual / mínimo
                    </div>
                  </div>
                </div>
              ))}
              {abaixoMin.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-6">
                  Estoque saudável.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
