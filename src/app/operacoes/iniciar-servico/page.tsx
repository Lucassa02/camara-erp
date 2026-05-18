"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  ClipboardCheck,
  Gauge,
  MapPin,
  PenLine,
  PlayCircle,
  Truck,
  User,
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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  ChecklistForm,
  type EstadoItem,
  calcularResultado,
  novoChecklist,
} from "@/interface/components/checklist-form";
import {
  findMaquinaPesada,
} from "@/infrastructure/mock-data/maquinas";
import { findProjeto, projetos } from "@/infrastructure/mock-data/projetos";
import { findCliente } from "@/infrastructure/mock-data/clientes";
import { formatNumero } from "@/shared/format";

type Etapa =
  | "projeto"
  | "maquina"
  | "checklist"
  | "horimetro"
  | "assinatura"
  | "confirmar";

const ETAPAS: { id: Etapa; titulo: string; descricao: string }[] = [
  { id: "projeto", titulo: "Projeto", descricao: "Selecione a obra em que vai operar" },
  { id: "maquina", titulo: "Máquina", descricao: "Escolha o equipamento alocado" },
  { id: "checklist", titulo: "Checklist", descricao: "Verifique a máquina antes de operar" },
  { id: "horimetro", titulo: "Horímetro", descricao: "Registre o horímetro inicial com foto" },
  { id: "assinatura", titulo: "Assinatura", descricao: "Cliente autoriza o início" },
  { id: "confirmar", titulo: "Confirmar", descricao: "Revise e inicie o serviço" },
];

export default function IniciarServicoPage() {
  const router = useRouter();
  const [etapa, setEtapa] = useState<Etapa>("projeto");
  const [projetoId, setProjetoId] = useState<string | null>(null);
  const [maquinaId, setMaquinaId] = useState<string | null>(null);
  const [horimetro, setHorimetro] = useState<string>("");
  const [fotoOK, setFotoOK] = useState(false);
  const [representante, setRepresentante] = useState("");
  const [assinaturaOK, setAssinaturaOK] = useState(false);
  const [observacoes, setObservacoes] = useState("");
  const [checklist, setChecklist] = useState<EstadoItem[]>(novoChecklist());
  const statsChecklist = calcularResultado(checklist);

  const projeto = projetoId ? findProjeto(projetoId) : null;
  const maquina = maquinaId ? findMaquinaPesada(maquinaId) : null;

  const ativos = useMemo(
    () => projetos.filter((p) => p.status === "EM_ANDAMENTO"),
    [],
  );

  const maquinasDisponiveis = useMemo(() => {
    if (!projeto) return [];
    return projeto.maquinasAlocadasIds
      .map(findMaquinaPesada)
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [projeto]);

  function avancar() {
    const i = ETAPAS.findIndex((e) => e.id === etapa);
    if (i < ETAPAS.length - 1) setEtapa(ETAPAS[i + 1].id);
  }

  function podeAvancar(): boolean {
    switch (etapa) {
      case "projeto":
        return Boolean(projetoId);
      case "maquina":
        return Boolean(maquinaId);
      case "checklist":
        return statsChecklist.podeFinalizar && statsChecklist.resultado !== "REPROVADO";
      case "horimetro":
        return Boolean(horimetro) && Number(horimetro) > 0 && fotoOK;
      case "assinatura":
        return Boolean(representante) && assinaturaOK;
      case "confirmar":
        return true;
    }
  }

  function iniciar() {
    toast.success("Serviço iniciado com sucesso!");
    router.push("/operacoes/servico-ativo");
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Iniciar serviço"
        descricao="Siga o passo a passo para registrar o início da operação em campo."
      />

      <Stepper etapaAtual={etapa} />

      <div className="mt-6">
        {etapa === "projeto" && (
          <Card>
            <CardHeader>
              <CardTitle>Em qual projeto você vai trabalhar?</CardTitle>
              <CardDescription>
                Apenas projetos em andamento são exibidos.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {ativos.map((p) => {
                const cliente = findCliente(p.clienteId);
                const ativo = projetoId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setProjetoId(p.id);
                      setMaquinaId(null);
                    }}
                    className={cn(
                      "text-left p-4 rounded-md border transition-all",
                      ativo
                        ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-muted/30",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono text-muted-foreground">
                          {p.codigo}
                        </div>
                        <div className="font-semibold text-sm mt-0.5">{p.nome}</div>
                        <div className="text-xs text-muted-foreground mt-1 inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {p.endereco.municipio}/{p.endereco.uf}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {cliente?.nome}
                        </div>
                      </div>
                      {ativo && (
                        <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        )}

        {etapa === "maquina" && (
          <Card>
            <CardHeader>
              <CardTitle>Qual máquina você vai operar?</CardTitle>
              <CardDescription>
                Equipamentos alocados em <strong>{projeto?.nome}</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {maquinasDisponiveis.map((m) => {
                const ativo = maquinaId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMaquinaId(m.id)}
                    className={cn(
                      "text-left p-4 rounded-md border transition-all",
                      ativo
                        ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-muted/30",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center shrink-0">
                        <Truck className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-mono text-muted-foreground">
                          {m.codigo}
                        </div>
                        <div className="font-semibold text-sm">{m.modelo}</div>
                        <div className="text-xs text-muted-foreground">
                          Horímetro atual: {formatNumero(m.horimetroAtual)}h
                        </div>
                      </div>
                      {ativo && (
                        <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
              {maquinasDisponiveis.length === 0 && (
                <div className="col-span-full text-center text-sm text-muted-foreground py-6">
                  Nenhuma máquina alocada para este projeto.
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {etapa === "checklist" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5" />
                Checklist pré-uso obrigatório
              </CardTitle>
              <CardDescription>
                Verifique cada item antes de liberar a operação. Marque <strong>OK</strong>,{" "}
                <strong>Falha</strong> (descrever) ou <strong>N/A</strong>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {statsChecklist.resultado === "REPROVADO" && (
                <div className="flex items-start gap-3 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3">
                  <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium text-rose-900 dark:text-rose-200">
                      Checklist reprovado — operação bloqueada
                    </div>
                    <div className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                      {statsChecklist.falhas} falha(s) impedem o início do serviço. Corrija ou
                      acione o almoxarifado/manutenção antes de operar.
                    </div>
                  </div>
                </div>
              )}
              {statsChecklist.resultado === "COM_RESSALVAS" &&
                statsChecklist.pendentes === 0 && (
                  <div className="flex items-start gap-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <div className="font-medium text-amber-900 dark:text-amber-200">
                        {statsChecklist.falhas} ressalva(s) registrada(s)
                      </div>
                      <div className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                        Operação liberada com monitoramento. Notifique o supervisor.
                      </div>
                    </div>
                  </div>
                )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {statsChecklist.ok}/{checklist.length} verificados ·{" "}
                  {statsChecklist.pendentes} pendentes
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 font-semibold">
                    <Check className="h-3 w-3" />
                    {statsChecklist.ok}
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 font-semibold">
                    <AlertTriangle className="h-3 w-3" />
                    {statsChecklist.falhas}
                  </span>
                </div>
              </div>
              <ChecklistForm itens={checklist} onChange={setChecklist} />
            </CardContent>
          </Card>
        )}

        {etapa === "horimetro" && (
          <Card>
            <CardHeader>
              <CardTitle>Registre o horímetro inicial</CardTitle>
              <CardDescription>
                Anote o valor exibido no painel da máquina e tire uma foto como evidência.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="horimetro" className="inline-flex items-center gap-1.5">
                    <Gauge className="h-4 w-4" />
                    Horímetro (horas)
                  </Label>
                  <Input
                    id="horimetro"
                    inputMode="decimal"
                    placeholder={maquina ? formatNumero(maquina.horimetroAtual) : "0.0"}
                    value={horimetro}
                    onChange={(e) => setHorimetro(e.target.value)}
                    className="text-xl font-mono tabular-nums h-14"
                  />
                  {maquina && (
                    <p className="text-xs text-muted-foreground">
                      Última leitura registrada:{" "}
                      <strong>{formatNumero(maquina.horimetroAtual)}h</strong>
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="inline-flex items-center gap-1.5">
                    <Camera className="h-4 w-4" />
                    Foto do horímetro
                  </Label>
                  <button
                    type="button"
                    onClick={() => setFotoOK(true)}
                    className={cn(
                      "w-full h-32 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-1.5 transition-colors",
                      fotoOK
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                        : "border-border hover:border-primary hover:bg-muted/40",
                    )}
                  >
                    {fotoOK ? (
                      <>
                        <Check className="h-7 w-7 text-emerald-600" />
                        <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                          Foto registrada
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Toque para substituir
                        </span>
                      </>
                    ) : (
                      <>
                        <Camera className="h-7 w-7 text-muted-foreground" />
                        <span className="text-sm font-medium">Tirar foto</span>
                        <span className="text-[11px] text-muted-foreground">
                          Câmera do dispositivo
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {etapa === "assinatura" && (
          <Card>
            <CardHeader>
              <CardTitle>Autorização do cliente</CardTitle>
              <CardDescription>
                O responsável pela obra deve assinar a tela autorizando o início do serviço.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2 max-w-md">
                <Label htmlFor="representante" className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  Nome do representante
                </Label>
                <Input
                  id="representante"
                  placeholder="Ex: Eng. Marcos Vinicius"
                  value={representante}
                  onChange={(e) => setRepresentante(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="inline-flex items-center gap-1.5">
                  <PenLine className="h-4 w-4" />
                  Assinatura
                </Label>
                <div
                  className={cn(
                    "h-48 rounded-md border-2 border-dashed flex items-center justify-center bg-muted/20 transition-colors",
                    assinaturaOK && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                  )}
                >
                  {assinaturaOK ? (
                    <div className="text-center">
                      <Check className="h-10 w-10 text-emerald-600 mx-auto" />
                      <div className="text-sm font-medium mt-2 text-emerald-700 dark:text-emerald-300">
                        Assinatura capturada
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground text-sm">
                      <PenLine className="h-8 w-8 mx-auto mb-1.5 opacity-50" />
                      Toque e arraste para assinar
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAssinaturaOK(false)}
                  >
                    Limpar
                  </Button>
                  <Button size="sm" onClick={() => setAssinaturaOK(true)}>
                    Confirmar assinatura
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {etapa === "confirmar" && projeto && maquina && (
          <Card>
            <CardHeader>
              <CardTitle>Revise antes de iniciar</CardTitle>
              <CardDescription>
                Confira os dados — depois de iniciar, o horímetro inicial não pode ser alterado.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Resumo rotulo="Projeto" valor={projeto.nome} subvalor={projeto.codigo} />
              <Resumo
                rotulo="Local"
                valor={`${projeto.endereco.municipio}/${projeto.endereco.uf}`}
              />
              <Separator />
              <Resumo
                rotulo="Máquina"
                valor={`${maquina.codigo} · ${maquina.modelo}`}
                subvalor={`${maquina.fabricante} ${maquina.ano} · ${maquina.placa}`}
              />
              <Resumo
                rotulo="Checklist pré-uso"
                valor={
                  statsChecklist.resultado === "APROVADO"
                    ? "Aprovado · 10/10 itens OK"
                    : `Com ressalvas · ${statsChecklist.falhas} falha(s) reportada(s)`
                }
                badge={statsChecklist.resultado === "APROVADO" ? "Aprovado" : "Ressalvas"}
                badgeVariante={
                  statsChecklist.resultado === "APROVADO" ? "ok" : "atencao"
                }
              />
              <Resumo
                rotulo="Horímetro inicial"
                valor={`${horimetro}h`}
                badge="Com foto"
              />
              <Separator />
              <Resumo
                rotulo="Cliente"
                valor={representante}
                badge="Assinou"
              />
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="obs">Observações (opcional)</Label>
                <Textarea
                  id="obs"
                  rows={3}
                  placeholder="Ex: chuva fraca pela manhã, acesso pela entrada lateral..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <Button
          variant="outline"
          onClick={() => {
            const i = ETAPAS.findIndex((e) => e.id === etapa);
            if (i > 0) setEtapa(ETAPAS[i - 1].id);
          }}
          disabled={etapa === "projeto"}
        >
          Voltar
        </Button>
        {etapa === "confirmar" ? (
          <Button size="lg" onClick={iniciar} disabled={!podeAvancar()}>
            <PlayCircle className="h-5 w-5" />
            Iniciar serviço agora
          </Button>
        ) : (
          <Button onClick={avancar} disabled={!podeAvancar()}>
            Próximo
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </PageContainer>
  );
}

function Stepper({ etapaAtual }: { etapaAtual: Etapa }) {
  const idx = ETAPAS.findIndex((e) => e.id === etapaAtual);
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-2">
      {ETAPAS.map((e, i) => {
        const concluida = i < idx;
        const ativa = i === idx;
        return (
          <li key={e.id} className="flex items-center gap-2 shrink-0">
            <div
              className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold",
                concluida && "bg-primary text-primary-foreground",
                ativa && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                !concluida && !ativa && "bg-muted text-muted-foreground",
              )}
            >
              {concluida ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <div className="hidden sm:block">
              <div
                className={cn(
                  "text-xs font-medium",
                  ativa ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {e.titulo}
              </div>
            </div>
            {i < ETAPAS.length - 1 && (
              <div
                className={cn(
                  "h-px w-8 sm:w-12",
                  concluida ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Resumo({
  rotulo,
  valor,
  subvalor,
  badge,
  badgeVariante = "ok",
}: {
  rotulo: string;
  valor: string;
  subvalor?: string;
  badge?: string;
  badgeVariante?: "ok" | "atencao";
}) {
  const corBadge =
    badgeVariante === "atencao"
      ? "text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/40"
      : "text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/40";
  const IconeBadge = badgeVariante === "atencao" ? AlertTriangle : Check;
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {rotulo}
        </div>
        <div className="text-sm font-medium">{valor}</div>
        {subvalor && (
          <div className="text-xs text-muted-foreground">{subvalor}</div>
        )}
      </div>
      {badge && (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium",
            corBadge,
          )}
        >
          <IconeBadge className="h-3 w-3" />
          {badge}
        </span>
      )}
    </div>
  );
}
