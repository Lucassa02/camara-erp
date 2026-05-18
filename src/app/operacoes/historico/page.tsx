"use client";

import { useMemo, useState } from "react";
import { Download, Filter, History, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { StatusServicoBadge } from "@/interface/components/status-badge";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import {
  servicos,
  toServicoResumo,
} from "@/infrastructure/mock-data/servicos";
import { formatDataHora, formatNumero } from "@/shared/format";
import { gerarPdfServico } from "@/shared/pdf-generators";
import type { StatusServico } from "@/domain/servico/types";

export default function HistoricoPage() {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<StatusServico | "TODOS">("TODOS");

  const lista = useMemo(() => {
    return servicos
      .map(toServicoResumo)
      .filter((s) => {
        if (filtro !== "TODOS" && s.status !== filtro) return false;
        if (!busca) return true;
        const q = busca.toLowerCase();
        return (
          s.projetoNome.toLowerCase().includes(q) ||
          s.operarioNome.toLowerCase().includes(q) ||
          s.maquinaCodigo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.inicio.localeCompare(a.inicio));
  }, [busca, filtro]);

  return (
    <PageContainer>
      <PageHeader
        titulo="Histórico de serviços"
        descricao="Auditoria de serviços iniciados e finalizados em campo."
      />

      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por projeto, operário ou máquina..."
              className="pl-9"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <Select
            value={filtro}
            onValueChange={(v) => setFiltro(v as StatusServico | "TODOS")}
          >
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos os status</SelectItem>
              <SelectItem value="EM_ANDAMENTO">Em andamento</SelectItem>
              <SelectItem value="FINALIZADO">Finalizados</SelectItem>
              <SelectItem value="CANCELADO">Cancelados</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Projeto</TableHead>
                <TableHead>Operário</TableHead>
                <TableHead>Máquina</TableHead>
                <TableHead className="text-right">Horímetro</TableHead>
                <TableHead className="text-right">Horas</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12">RDO</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((s) => {
                const base = servicos.find((x) => x.id === s.id)!;
                return (
                <TableRow key={s.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDataHora(s.inicio)}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {s.projetoNome}
                  </TableCell>
                  <TableCell className="text-sm">{s.operarioNome}</TableCell>
                  <TableCell>
                    <span className="font-mono text-xs">{s.maquinaCodigo}</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      {s.maquinaModelo}
                    </span>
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
                  <TableCell className="text-sm text-muted-foreground">
                    {s.nomeRepresentanteCliente ?? "—"}
                  </TableCell>
                  <TableCell>
                    <StatusServicoBadge status={s.status} />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => gerarPdfServico(base)}
                      title="Baixar RDO em PDF"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );})}
              {lista.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-sm text-muted-foreground py-8">
                    <History className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                    Nenhum serviço encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
