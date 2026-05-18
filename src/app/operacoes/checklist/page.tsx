"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  Eye,
  Gauge,
  MapPin,
  MinusCircle,
  Plus,
  X,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { StatCard } from "@/interface/components/stat-card";
import {
  ChecklistForm,
  type EstadoItem,
  calcularResultado,
  novoChecklist,
} from "@/interface/components/checklist-form";
import {
  checklists,
  toChecklistResumo,
} from "@/infrastructure/mock-data/checklists";
import { maquinasPesadas } from "@/infrastructure/mock-data/maquinas";
import { projetos } from "@/infrastructure/mock-data/projetos";
import type {
  Checklist,
  ResultadoChecklist,
} from "@/domain/checklist/types";
import { formatDataHora, formatNumero } from "@/shared/format";

export default function ChecklistPage() {
  const [novoOpen, setNovoOpen] = useState(false);
  const [verChecklist, setVerChecklist] = useState<Checklist | null>(null);

  const lista = useMemo(
    () =>
      checklists
        .map(toChecklistResumo)
        .sort((a, b) => b.realizadoEm.localeCompare(a.realizadoEm)),
    [],
  );

  const aprovados = lista.filter((c) => c.resultado === "APROVADO").length;
  const ressalvas = lista.filter((c) => c.resultado === "COM_RESSALVAS").length;
  const reprovados = lista.filter((c) => c.resultado === "REPROVADO").length;

  return (
    <PageContainer>
      <PageHeader
        titulo="Checklist pré-uso"
        descricao="Verificação obrigatória antes de iniciar a operação de uma máquina pesada."
        acoes={
          <Button onClick={() => setNovoOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo checklist
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          titulo="Realizados (30d)"
          valor={String(lista.length)}
          hint="checklists registrados"
          icone={ClipboardCheck}
          acento="azul"
        />
        <StatCard
          titulo="Aprovados"
          valor={String(aprovados)}
          hint="100% dos itens OK"
          icone={Check}
          acento="verde"
        />
        <StatCard
          titulo="Com ressalvas"
          valor={String(ressalvas)}
          hint="operação liberada com monitoramento"
          icone={AlertTriangle}
          acento="ambar"
        />
        <StatCard
          titulo="Reprovados"
          valor={String(reprovados)}
          hint="operação bloqueada"
          icone={X}
          acento={reprovados > 0 ? "vermelho" : "default"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de checklists</CardTitle>
          <CardDescription>Verificações realizadas pelos operários.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Operário</TableHead>
                <TableHead>Máquina</TableHead>
                <TableHead>Projeto</TableHead>
                <TableHead className="text-right">Horímetro</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDataHora(c.realizadoEm)}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {c.operarioNome}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs">{c.maquinaCodigo}</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      {c.maquinaModelo}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{c.projetoNome}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs">
                    {formatNumero(c.horimetro)}h
                  </TableCell>
                  <TableCell>
                    <ResultadoBadge resultado={c.resultado} falhas={c.falhas} />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setVerChecklist(c)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {lista.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">
                    <ClipboardCheck className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                    Nenhum checklist registrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogNovoChecklist open={novoOpen} onClose={() => setNovoOpen(false)} />
      <DialogVerChecklist
        checklist={verChecklist}
        onClose={() => setVerChecklist(null)}
      />
    </PageContainer>
  );
}

function ResultadoBadge({
  resultado,
  falhas,
}: {
  resultado: ResultadoChecklist;
  falhas: number;
}) {
  if (resultado === "APROVADO") {
    return (
      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
        <Check className="h-3 w-3" />
        Aprovado
      </Badge>
    );
  }
  if (resultado === "COM_RESSALVAS") {
    return (
      <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <AlertTriangle className="h-3 w-3" />
        {falhas} ressalva(s)
      </Badge>
    );
  }
  return (
    <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
      <X className="h-3 w-3" />
      Reprovado · {falhas} falha(s)
    </Badge>
  );
}

function DialogNovoChecklist({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [projetoId, setProjetoId] = useState("");
  const [maquinaId, setMaquinaId] = useState("");
  const [horimetro, setHorimetro] = useState("");
  const [local, setLocal] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [itens, setItens] = useState<EstadoItem[]>(novoChecklist());

  const stats = calcularResultado(itens);
  const ativos = projetos.filter((p) => p.status === "EM_ANDAMENTO");

  function reset() {
    setProjetoId("");
    setMaquinaId("");
    setHorimetro("");
    setLocal("");
    setObservacoes("");
    setItens(novoChecklist());
  }

  function salvar() {
    if (!projetoId || !maquinaId || !horimetro) {
      toast.error("Preencha projeto, máquina e horímetro.");
      return;
    }
    if (!stats.podeFinalizar) {
      if (stats.pendentes > 0) {
        toast.error(
          `${stats.pendentes} item(ns) sem verificação. Marque OK, Falha ou N/A.`,
        );
      } else {
        toast.error(
          `${stats.falhasSemObservacao} falha(s) sem observação. Descreva o problema.`,
        );
      }
      return;
    }
    const msg =
      stats.resultado === "APROVADO"
        ? "Checklist aprovado!"
        : stats.resultado === "COM_RESSALVAS"
          ? `Checklist registrado com ${stats.falhas} ressalva(s).`
          : `Checklist reprovado — ${stats.falhas} falha(s). Operação bloqueada.`;
    toast.success(msg);
    reset();
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Novo checklist pré-uso
          </DialogTitle>
          <DialogDescription>
            Verifique cada item antes de liberar a operação da máquina.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="prj">Projeto</Label>
            <Select
              value={projetoId}
              onValueChange={(v) => setProjetoId(v ?? "")}
            >
              <SelectTrigger id="prj">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {ativos.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.codigo} — {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mq">Máquina</Label>
            <Select
              value={maquinaId}
              onValueChange={(v) => setMaquinaId(v ?? "")}
            >
              <SelectTrigger id="mq">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {maquinasPesadas.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.codigo} — {m.modelo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="hr" className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4" />
              Horímetro inicial
            </Label>
            <Input
              id="hr"
              inputMode="decimal"
              value={horimetro}
              onChange={(e) => setHorimetro(e.target.value)}
              placeholder="0.0"
              className="font-mono tabular-nums"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lc" className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Local da operação
            </Label>
            <Input
              id="lc"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder="Ex: Lote 14, Sapé/PB"
            />
          </div>
        </div>

        <Separator />

        <div>
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-semibold">Itens de verificação</Label>
            <ResumoChips stats={stats} />
          </div>
          <ChecklistForm itens={itens} onChange={setItens} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="obs">Observações gerais</Label>
          <Textarea
            id="obs"
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Opcional"
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              reset();
              onClose();
            }}
          >
            <X className="h-4 w-4" />
            Cancelar
          </Button>
          <Button onClick={salvar}>
            <Check className="h-4 w-4" />
            Concluir checklist
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResumoChips({
  stats,
}: {
  stats: ReturnType<typeof calcularResultado>;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px]">
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
        <Check className="h-3 w-3" />
        {stats.ok}
      </span>
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
        <AlertTriangle className="h-3 w-3" />
        {stats.falhas}
      </span>
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
        <MinusCircle className="h-3 w-3" />
        {stats.na}
      </span>
      {stats.pendentes > 0 && (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
          {stats.pendentes} pendentes
        </span>
      )}
    </div>
  );
}

function DialogVerChecklist({
  checklist,
  onClose,
}: {
  checklist: Checklist | null;
  onClose: () => void;
}) {
  if (!checklist) return null;
  const resumo = toChecklistResumo(checklist);
  return (
    <Dialog
      open={Boolean(checklist)}
      onOpenChange={(o) => !o && onClose()}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Checklist
            <ResultadoBadge
              resultado={checklist.resultado}
              falhas={resumo.falhas}
            />
          </DialogTitle>
          <DialogDescription>
            <strong>{resumo.operarioNome}</strong> · {resumo.maquinaCodigo}{" "}
            {resumo.maquinaModelo} · {formatDataHora(checklist.realizadoEm)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <Info rotulo="Projeto" valor={resumo.projetoNome} />
          <Info
            rotulo="Horímetro"
            valor={`${formatNumero(checklist.horimetro)}h`}
          />
          <Info rotulo="Local" valor={checklist.local ?? "—"} />
        </div>

        <Separator />

        <div className="space-y-1.5">
          {checklist.itens.map((it) => (
            <div
              key={it.id}
              className="flex items-start gap-2 p-2 rounded border bg-card"
            >
              <StatusBadgeMini status={it.status} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{it.titulo}</div>
                {it.observacao && (
                  <div className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                    {it.observacao}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {checklist.observacoes && (
          <>
            <Separator />
            <div className="text-sm">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                Observações gerais
              </div>
              <p>{checklist.observacoes}</p>
            </div>
          </>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {rotulo}
      </div>
      <div className="font-medium">{valor}</div>
    </div>
  );
}

function StatusBadgeMini({ status }: { status: "OK" | "FALHA" | "NAO_APLICA" }) {
  if (status === "OK") {
    return (
      <div className="h-5 w-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
        <Check className="h-3 w-3" />
      </div>
    );
  }
  if (status === "FALHA") {
    return (
      <div className="h-5 w-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5">
        <AlertTriangle className="h-3 w-3" />
      </div>
    );
  }
  return (
    <div className="h-5 w-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center shrink-0 mt-0.5">
      <MinusCircle className="h-3 w-3" />
    </div>
  );
}
