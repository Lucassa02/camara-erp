"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Clock,
  Download,
  Gauge,
  MapPin,
  PenLine,
  Receipt,
  Square,
  Truck,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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
  toServicoResumo,
} from "@/infrastructure/mock-data/servicos";
import { formatHora, formatNumero } from "@/shared/format";
import { gerarPdfServico, gerarRoteiroDoDia } from "@/shared/pdf-generators";
import { useSessao } from "@/shared/sessao";

export default function ServicoAtivoPage() {
  const router = useRouter();
  const { usuario } = useSessao();
  const [encerrarOpen, setEncerrarOpen] = useState(false);
  const [horimetroFinal, setHorimetroFinal] = useState("");
  const [fotoFinal, setFotoFinal] = useState(false);

  if (!usuario) return null;
  const operarioId =
    usuario.perfil === "OPERARIO" ? usuario.id : "01HXY00000000000000000OPE1";
  const ativo = servicoAtivoDoOperario(operarioId);

  if (!ativo) {
    return (
      <PageContainer>
        <PageHeader
          titulo="Serviço ativo"
          descricao="Acompanhamento do serviço em andamento."
        />
        <Card>
          <CardContent className="text-center py-10">
            <p className="text-muted-foreground text-sm">
              Você não tem serviço em andamento no momento.
            </p>
            <Button className="mt-4" onClick={() => router.push("/operacoes/iniciar-servico")}>
              Iniciar serviço
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  const resumo = toServicoResumo(ativo);
  const projeto = findProjeto(ativo.projetoId);
  const projetoResumo = projeto ? toProjetoResumo(projeto) : null;
  const maquina = findMaquinaPesada(ativo.maquinaId);

  const inicio = new Date(ativo.inicio);
  const agora = new Date();
  const decorrido = Math.max(
    0,
    Math.round(((agora.getTime() - inicio.getTime()) / 1000 / 60) | 0),
  );
  const horasDecorrido = Math.floor(decorrido / 60);
  const minDecorrido = decorrido % 60;

  function encerrar() {
    if (!horimetroFinal || !fotoFinal) {
      toast.error("Preencha o horímetro final e a foto antes de encerrar.");
      return;
    }
    toast.success("Serviço encerrado com sucesso!");
    setEncerrarOpen(false);
    router.push("/operacoes/dashboard");
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Serviço em andamento"
        descricao="Acompanhe e finalize o serviço quando concluir."
        acoes={
          <>
            <Button variant="outline" onClick={() => gerarPdfServico(ativo)}>
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Baixar RDO</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => gerarRoteiroDoDia(operarioId)}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Roteiro</span>
            </Button>
            <Button variant="destructive" onClick={() => setEncerrarOpen(true)}>
              <Square className="h-4 w-4" />
              <span className="hidden sm:inline">Encerrar serviço</span>
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-2 mb-6 -mt-2">
        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
          Em operação há {horasDecorrido}h {minDecorrido}min
        </Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Projeto e máquina
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Linha rotulo="Projeto" valor={resumo.projetoNome} />
            {projetoResumo && (
              <Linha
                rotulo="Local"
                valor={`${projetoResumo.endereco.municipio}/${projetoResumo.endereco.uf}`}
                icone={MapPin}
              />
            )}
            <Separator />
            <Linha
              rotulo="Máquina"
              valor={`${maquina?.codigo} · ${maquina?.modelo}`}
            />
            <Linha
              rotulo="Horímetro inicial"
              valor={`${formatNumero(ativo.horimetroInicial)}h`}
            />
            <Linha rotulo="Início" valor={formatHora(ativo.inicio)} icone={Clock} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PenLine className="h-4 w-4" />
              Autorização do cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Representante
              </div>
              <div className="font-medium">{ativo.nomeRepresentanteCliente}</div>
            </div>
            <div className="h-24 rounded-md border bg-muted/30 flex items-center justify-center">
              <span className="text-xs text-muted-foreground italic">
                Assinatura registrada
              </span>
            </div>
            <Button variant="outline" size="sm" className="w-full">
              <PenLine className="h-4 w-4" />
              Coletar nova assinatura
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Custos vinculados
            </CardTitle>
            <CardDescription>Atualizado automaticamente.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <CustoLinha rotulo="Horas-máquina (estimativa)" valor={`${horasDecorrido}h ${minDecorrido}min`} />
            <CustoLinha rotulo="Peças requisitadas hoje" valor="R$ 762,50" />
            <CustoLinha rotulo="NFs lançadas hoje" valor="R$ 0,00" />
            <Separator />
            <Button variant="outline" size="sm" className="w-full" asChild>
              <a href="/operacoes/notas-fiscais">
                <Receipt className="h-4 w-4" />
                Lançar NF
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20">
        <CardHeader>
          <CardTitle className="text-base">Antes de encerrar</CardTitle>
          <CardDescription>
            Confira o checklist obrigatório:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <Check_item label="Horímetro inicial registrado com foto" ok />
            <Check_item label="Assinatura do cliente autorizando o serviço" ok />
            <Check_item label="Lançar despesas de deslocamento (se houver)" />
            <Check_item label="Registrar horímetro final com foto ao parar" />
            <Check_item label="Coletar nova assinatura do cliente no encerramento" />
          </ul>
        </CardContent>
      </Card>

      <Dialog open={encerrarOpen} onOpenChange={setEncerrarOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Encerrar serviço</DialogTitle>
            <DialogDescription>
              Informe o horímetro final e tire a foto antes de finalizar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hf" className="inline-flex items-center gap-1.5">
                <Gauge className="h-4 w-4" />
                Horímetro final
              </Label>
              <Input
                id="hf"
                inputMode="decimal"
                placeholder={formatNumero(ativo.horimetroInicial)}
                value={horimetroFinal}
                onChange={(e) => setHorimetroFinal(e.target.value)}
                className="text-xl h-14 font-mono tabular-nums"
              />
              <p className="text-xs text-muted-foreground">
                Inicial: <strong>{formatNumero(ativo.horimetroInicial)}h</strong>
              </p>
            </div>
            <div className="space-y-2">
              <Label>Foto do horímetro final</Label>
              <button
                type="button"
                onClick={() => setFotoFinal(true)}
                className={cn(
                  "w-full h-24 rounded-md border-2 border-dashed flex items-center justify-center gap-2 transition-colors",
                  fotoFinal
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                    : "border-border hover:border-primary hover:bg-muted/40 text-muted-foreground",
                )}
              >
                {fotoFinal ? (
                  <>
                    <Check className="h-5 w-5" />
                    <span className="text-sm font-medium">Foto registrada</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5" />
                    <span className="text-sm">Tirar foto</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEncerrarOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={encerrar}>
              <Square className="h-4 w-4" />
              Encerrar serviço
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}

function Linha({
  rotulo,
  valor,
  icone: Icone,
}: {
  rotulo: string;
  valor: string;
  icone?: typeof Clock;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {rotulo}
      </div>
      <div className="text-sm font-medium inline-flex items-center gap-1.5">
        {Icone && <Icone className="h-3.5 w-3.5 text-muted-foreground" />}
        {valor}
      </div>
    </div>
  );
}

function CustoLinha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground text-xs">{rotulo}</span>
      <span className="tabular-nums font-medium">{valor}</span>
    </div>
  );
}

function Check_item({ label, ok = false }: { label: string; ok?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <div
        className={cn(
          "h-4 w-4 rounded-full flex items-center justify-center shrink-0",
          ok ? "bg-emerald-500 text-white" : "border-2 border-muted-foreground/40",
        )}
      >
        {ok && <Check className="h-3 w-3" />}
      </div>
      <span className={cn(ok ? "line-through text-muted-foreground" : "")}>
        {label}
      </span>
    </li>
  );
}
