"use client";

import { useState } from "react";
import {
  Check,
  Download,
  Plus,
  Receipt,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  notasFiscais,
  toNotaFiscalResumo,
} from "@/infrastructure/mock-data/notas-fiscais";
import { projetos } from "@/infrastructure/mock-data/projetos";
import { formatData, formatMoeda } from "@/shared/format";
import type { TipoNotaFiscal } from "@/domain/nota-fiscal/types";
import { gerarPdfNotaFiscal } from "@/shared/pdf-generators";

const TIPOS: { value: TipoNotaFiscal; label: string }[] = [
  { value: "COMBUSTIVEL", label: "Combustível" },
  { value: "HOSPEDAGEM", label: "Hospedagem" },
  { value: "ALIMENTACAO", label: "Alimentação" },
  { value: "PEDAGIO", label: "Pedágio" },
  { value: "MANUTENCAO", label: "Manutenção" },
  { value: "OUTROS", label: "Outros" },
];

export default function NotasFiscaisPage() {
  const [open, setOpen] = useState(false);
  const lista = notasFiscais
    .map(toNotaFiscalResumo)
    .sort((a, b) => b.data.localeCompare(a.data));
  const total = lista.reduce((acc, n) => acc + n.valor, 0);

  return (
    <PageContainer>
      <PageHeader
        titulo="Notas fiscais"
        descricao="Custos com deslocamento, alimentação e operação fora da base."
        acoes={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Lançar nova NF
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Total lançado
            </div>
            <div className="text-2xl font-semibold tabular-nums mt-2">
              {formatMoeda(total)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {lista.length} documento(s)
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Por tipo
            </div>
            <div className="mt-3 space-y-1.5 text-sm">
              {Object.entries(
                lista.reduce<Record<string, number>>((acc, n) => {
                  acc[n.tipo] = (acc[n.tipo] ?? 0) + n.valor;
                  return acc;
                }, {}),
              ).map(([t, v]) => (
                <div key={t} className="flex justify-between">
                  <span>{TIPOS.find((x) => x.value === t)?.label ?? t}</span>
                  <span className="tabular-nums font-medium">{formatMoeda(v)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Lembrete
            </div>
            <div className="mt-2 text-sm">
              Lance a NF no mesmo dia da despesa para que o custo do projeto fique sempre atualizado.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Projeto</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead>Anexo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((n) => (
                <TableRow key={n.id}>
                  <TableCell className="font-mono text-xs">{n.numero}</TableCell>
                  <TableCell className="text-sm">{n.projetoNome}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {TIPOS.find((t) => t.value === n.tipo)?.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{n.fornecedor}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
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
                      title="Baixar comprovante em PDF"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogLancar open={open} onClose={() => setOpen(false)} />
    </PageContainer>
  );
}

function DialogLancar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [projetoId, setProjetoId] = useState("");
  const [tipo, setTipo] = useState<TipoNotaFiscal>("COMBUSTIVEL");
  const [numero, setNumero] = useState("");
  const [fornecedor, setFornecedor] = useState("");
  const [valor, setValor] = useState("");
  const [arquivoOK, setArquivoOK] = useState(false);
  const [observacoes, setObservacoes] = useState("");

  function salvar() {
    if (!projetoId || !numero || !fornecedor || !valor) {
      toast.error("Preencha projeto, número, fornecedor e valor.");
      return;
    }
    toast.success("NF lançada e vinculada ao projeto.");
    setProjetoId("");
    setNumero("");
    setFornecedor("");
    setValor("");
    setArquivoOK(false);
    setObservacoes("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Lançar nota fiscal
          </DialogTitle>
          <DialogDescription>
            Vincule a NF ao projeto certo para que o custo apareça na consolidação.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="prj">Projeto</Label>
            <Select value={projetoId} onValueChange={(v) => setProjetoId(v ?? "")}>
              <SelectTrigger id="prj">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {projetos
                  .filter((p) => p.status === "EM_ANDAMENTO")
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="tipo-nf">Tipo</Label>
              <Select
                value={tipo}
                onValueChange={(v) => setTipo(v as TipoNotaFiscal)}
              >
                <SelectTrigger id="tipo-nf">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="numero">Número da NF</Label>
              <Input
                id="numero"
                placeholder="Ex: NF 482910"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="forn">Fornecedor</Label>
              <Input
                id="forn"
                placeholder="Razão social"
                value={fornecedor}
                onChange={(e) => setFornecedor(e.target.value)}
              />
            </div>
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="valor">Valor (R$)</Label>
              <Input
                id="valor"
                inputMode="decimal"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Anexar foto / PDF da nota</Label>
            <button
              type="button"
              onClick={() => setArquivoOK(true)}
              className={cn(
                "w-full h-28 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-colors",
                arquivoOK
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                  : "border-border hover:border-primary hover:bg-muted/40 text-muted-foreground",
              )}
            >
              {arquivoOK ? (
                <>
                  <Check className="h-6 w-6" />
                  <span className="text-sm font-medium">Arquivo anexado</span>
                  <span className="text-[11px]">Toque para trocar</span>
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6" />
                  <span className="text-sm font-medium">Enviar arquivo</span>
                  <span className="text-[11px]">JPG, PNG ou PDF</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="obs-nf">Observações</Label>
            <Textarea
              id="obs-nf"
              rows={2}
              placeholder="Opcional"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4" />
            Cancelar
          </Button>
          <Button onClick={salvar}>
            <Check className="h-4 w-4" />
            Salvar NF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
