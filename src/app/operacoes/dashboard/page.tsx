"use client";

import Link from "next/link";
import {
  Activity,
  Clock,
  Gauge,
  MapPin,
  PenLine,
  PlayCircle,
  Receipt,
  Truck,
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
import { StatCard } from "@/interface/components/stat-card";
import { StatusServicoBadge } from "@/interface/components/status-badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { findMaquinaPesada } from "@/infrastructure/mock-data/maquinas";
import {
  findProjeto,
  toProjetoResumo,
} from "@/infrastructure/mock-data/projetos";
import {
  servicoAtivoDoOperario,
  servicosDoOperario,
  toServicoResumo,
} from "@/infrastructure/mock-data/servicos";
import { formatDataHora, formatHora, formatNumero } from "@/shared/format";
import { gerarRoteiroDoDia } from "@/shared/pdf-generators";
import { useSessao } from "@/shared/sessao";
import { Download } from "lucide-react";
import { GraficoHorasSemana } from "./_components/grafico-horas-semana";

export default function OperacoesDashboardPage() {
  const { usuario } = useSessao();
  if (!usuario) return null;

  const operarioId =
    usuario.perfil === "OPERARIO" ? usuario.id : "01HXY00000000000000000OPE1";

  const ativo = servicoAtivoDoOperario(operarioId);
  const historico = servicosDoOperario(operarioId)
    .filter((s) => s.status !== "EM_ANDAMENTO")
    .map(toServicoResumo)
    .sort((a, b) => b.inicio.localeCompare(a.inicio));

  const horasMes = historico.reduce(
    (acc, s) => acc + (s.horasTrabalhadas ?? 0),
    0,
  );

  return (
    <PageContainer>
      <PageHeader
        titulo={`Bom dia, ${usuario.nome.split(" ")[0]}`}
        descricao="Acompanhe seu serviço em andamento e o histórico do mês."
        acoes={
          <Button
            variant="outline"
            onClick={() => gerarRoteiroDoDia(operarioId)}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Roteiro do dia</span>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          titulo="Status agora"
          valor={ativo ? "Em operação" : "Sem serviço ativo"}
          hint={ativo ? `desde ${formatHora(ativo.inicio)}` : "pronto para iniciar"}
          icone={Activity}
          acento={ativo ? "verde" : "default"}
        />
        <StatCard
          titulo="Horas no mês"
          valor={formatNumero(horasMes)}
          hint={`${historico.length} serviço(s)`}
          icone={Clock}
          acento="azul"
        />
        <StatCard
          titulo="Serviços finalizados"
          valor={String(historico.length)}
          hint="últimos 30 dias"
          icone={Truck}
          acento="ambar"
        />
        <StatCard
          titulo="NFs lançadas"
          valor="3"
          hint="aguardando aprovação"
          icone={Receipt}
        />
      </div>

      {ativo ? <ServicoAtivoCard servicoId={ativo.id} /> : <SemServicoCard />}

      <div className="grid gap-4 lg:grid-cols-2 mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Sua semana</CardTitle>
            <CardDescription>
              Horas registradas pelo horímetro nos últimos 7 dias.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GraficoHorasSemana />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo do mês</CardTitle>
            <CardDescription>
              Indicadores que afetam o seu RDO e fechamento.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ResumoLinha rotulo="Horas trabalhadas" valor={`${formatNumero(horasMes)} h`} />
            <ResumoLinha
              rotulo="Custo gerado (mão de obra)"
              valor={`R$ ${formatNumero(horasMes * 180)}`}
              hint="à base de R$ 180/h"
            />
            <ResumoLinha
              rotulo="Disponibilidade"
              valor={ativo ? "Em campo" : "Liberado"}
            />
            <ResumoLinha
              rotulo="Documentos pendentes"
              valor="0"
              hint="todos os RDOs assinados"
            />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Histórico recente</CardTitle>
          <CardDescription>Serviços finalizados nos últimos dias.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {historico.map((s) => (
            <div
              key={s.id}
              className="flex items-center gap-4 p-3 rounded-md border bg-card/50"
            >
              <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                <Truck className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{s.projetoNome}</div>
                <div className="text-xs text-muted-foreground">
                  {s.maquinaCodigo} · {s.maquinaModelo}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums">
                  {s.horasTrabalhadas ?? "—"}h
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDataHora(s.inicio).split(" ")[0]}
                </div>
              </div>
              <StatusServicoBadge status={s.status} />
            </div>
          ))}
          {historico.length === 0 && (
            <div className="text-center text-sm text-muted-foreground py-6">
              Sem histórico no período.
            </div>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  );
}

function ServicoAtivoCard({ servicoId }: { servicoId: string }) {
  const { usuario } = useSessao();
  const operarioId =
    usuario?.perfil === "OPERARIO" ? usuario.id : "01HXY00000000000000000OPE1";
  const ativo = servicoAtivoDoOperario(operarioId);
  if (!ativo || ativo.id !== servicoId) return null;

  const resumo = toServicoResumo(ativo);
  const projeto = findProjeto(ativo.projetoId);
  const projetoResumo = projeto ? toProjetoResumo(projeto) : null;
  const maquina = findMaquinaPesada(ativo.maquinaId);

  return (
    <Card className="border-primary/40 bg-primary/[0.02]">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-primary font-medium uppercase tracking-wider">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Serviço em andamento
          </div>
          <CardTitle className="mt-1">{resumo.projetoNome}</CardTitle>
          {projetoResumo && (
            <CardDescription className="inline-flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {projetoResumo.endereco.municipio}/{projetoResumo.endereco.uf}
            </CardDescription>
          )}
        </div>
        <Button asChild>
          <Link href="/operacoes/servico-ativo">
            <Gauge className="h-4 w-4" />
            Abrir
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-3">
          <Info rotulo="Máquina">
            <div className="font-mono text-xs">{maquina?.codigo}</div>
            <div className="text-sm font-medium">{maquina?.modelo}</div>
          </Info>
          <Info rotulo="Horímetro inicial">
            <div className="text-sm font-semibold tabular-nums">
              {formatNumero(ativo.horimetroInicial)}h
            </div>
            <div className="text-xs text-muted-foreground">
              registrado às {formatHora(ativo.inicio)}
            </div>
          </Info>
          <Info rotulo="Cliente">
            <div className="text-sm">{ativo.nomeRepresentanteCliente ?? "—"}</div>
            <div className="text-xs text-muted-foreground">assinou autorização</div>
          </Info>
        </div>
        <Separator className="my-4" />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/operacoes/assinatura">
              <PenLine className="h-4 w-4" />
              Atualizar assinatura
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/operacoes/notas-fiscais">
              <Receipt className="h-4 w-4" />
              Lançar NF
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SemServicoCard() {
  return (
    <Card className="border-dashed bg-muted/20">
      <CardContent className="py-10 text-center">
        <div className="h-14 w-14 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-3">
          <PlayCircle className="h-7 w-7 text-primary" />
        </div>
        <h3 className="text-base font-semibold">Nenhum serviço em andamento</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
          Selecione um projeto e uma máquina para começar a registrar a operação.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/operacoes/iniciar-servico">
            <PlayCircle className="h-4 w-4" />
            Iniciar serviço
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function Info({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
        {rotulo}
      </div>
      {children}
    </div>
  );
}

function ResumoLinha({
  rotulo,
  valor,
  hint,
}: {
  rotulo: string;
  valor: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/40">
      <div className="min-w-0">
        <div className="text-sm font-medium truncate">{rotulo}</div>
        {hint && (
          <div className="text-[11px] text-muted-foreground">{hint}</div>
        )}
      </div>
      <div className="text-sm font-semibold tabular-nums">{valor}</div>
    </div>
  );
}
