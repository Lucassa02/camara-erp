"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardList, Download, Eye, Search, X } from "lucide-react";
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
import { StatusRequisicaoBadge } from "@/interface/components/status-badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  requisicoes,
  toRequisicaoResumo,
} from "@/infrastructure/mock-data/requisicoes";
import { formatDataHora, formatMoeda } from "@/shared/format";
import { gerarPdfRequisicao } from "@/shared/pdf-generators";
import type { Requisicao, StatusRequisicao } from "@/domain/requisicao/types";
import { toast } from "sonner";

export default function RequisicoesPage() {
  const [filtroStatus, setFiltroStatus] = useState<StatusRequisicao | "TODAS">("TODAS");
  const [busca, setBusca] = useState("");
  const [selecionada, setSelecionada] = useState<Requisicao | null>(null);

  const lista = useMemo(() => {
    return requisicoes
      .map(toRequisicaoResumo)
      .filter((r) => {
        if (filtroStatus !== "TODAS" && r.status !== filtroStatus) return false;
        if (!busca) return true;
        const q = busca.toLowerCase();
        return (
          r.numero.toLowerCase().includes(q) ||
          r.projetoNome.toLowerCase().includes(q) ||
          r.solicitanteNome.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  }, [filtroStatus, busca]);

  return (
    <PageContainer>
      <PageHeader
        titulo="Requisições"
        descricao="Pedidos de peças dos projetos em campo."
      />

      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por número, projeto ou solicitante..."
              className="pl-9"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <Select
            value={filtroStatus}
            onValueChange={(v) => setFiltroStatus(v as StatusRequisicao | "TODAS")}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODAS">Todos os status</SelectItem>
              <SelectItem value="PENDENTE">Pendentes</SelectItem>
              <SelectItem value="ATENDIDA">Atendidas</SelectItem>
              <SelectItem value="PARCIAL">Parciais</SelectItem>
              <SelectItem value="NEGADA">Negadas</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Projeto</TableHead>
                <TableHead>Solicitante</TableHead>
                <TableHead>Aberta em</TableHead>
                <TableHead className="text-right">Itens</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{r.numero}</TableCell>
                  <TableCell className="text-sm">{r.projetoNome}</TableCell>
                  <TableCell className="text-sm">{r.solicitanteNome}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDataHora(r.criadoEm)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.itens.length}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-medium">
                    {formatMoeda(r.valorTotal)}
                  </TableCell>
                  <TableCell>
                    <StatusRequisicaoBadge status={r.status} />
                  </TableCell>
                  <TableCell className="flex gap-0.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelecionada(r)}
                      title="Ver detalhes"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const base = requisicoes.find((x) => x.id === r.id)!;
                        gerarPdfRequisicao(base);
                      }}
                      title="Baixar PDF"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {lista.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">
                    <ClipboardList className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                    Nenhuma requisição encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DetalheRequisicao
        requisicao={selecionada}
        onClose={() => setSelecionada(null)}
      />
    </PageContainer>
  );
}

function DetalheRequisicao({
  requisicao,
  onClose,
}: {
  requisicao: Requisicao | null;
  onClose: () => void;
}) {
  if (!requisicao) return null;

  const resumo = toRequisicaoResumo(requisicao);
  const podeAtender = requisicao.status === "PENDENTE";

  return (
    <Dialog open={Boolean(requisicao)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono text-sm">{requisicao.numero}</span>
            <StatusRequisicaoBadge status={requisicao.status} />
          </DialogTitle>
          <DialogDescription>
            Solicitado por <strong>{resumo.solicitanteNome}</strong> para{" "}
            <strong>{resumo.projetoNome}</strong> em{" "}
            {formatDataHora(requisicao.criadoEm)}.
          </DialogDescription>
        </DialogHeader>

        <div className="border rounded-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Peça</TableHead>
                <TableHead className="text-right">Solic.</TableHead>
                <TableHead className="text-right">Atendido</TableHead>
                <TableHead className="text-right">Custo unit.</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requisicao.itens.map((it) => (
                <TableRow key={it.pecaId}>
                  <TableCell>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {it.pecaCodigo}
                    </div>
                    <div className="text-sm">{it.pecaDescricao}</div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {it.quantidadeSolicitada}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {it.quantidadeAtendida}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs">
                    {formatMoeda(it.custoUnitario)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-medium">
                    {formatMoeda(it.custoUnitario * it.quantidadeAtendida)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {requisicao.observacoes && (
          <>
            <Separator />
            <div className="text-sm">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Observações
              </div>
              <p>{requisicao.observacoes}</p>
            </div>
          </>
        )}

        <div className="flex items-center justify-between rounded-md bg-muted p-3">
          <span className="text-sm text-muted-foreground">Total atendido</span>
          <span className="text-lg font-semibold tabular-nums">
            {formatMoeda(resumo.valorTotal)}
          </span>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => gerarPdfRequisicao(requisicao)}
          >
            <Download className="h-4 w-4" />
            Baixar PDF
          </Button>
          {podeAtender ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  toast.error(`Requisição ${requisicao.numero} negada.`);
                  onClose();
                }}
              >
                <X className="h-4 w-4" />
                Negar
              </Button>
              <Button
                onClick={() => {
                  toast.success(`Requisição ${requisicao.numero} atendida.`);
                  onClose();
                }}
              >
                <Check className="h-4 w-4" />
                Atender
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
