"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";
import { formatDataHora, formatMoeda, formatNumero } from "@/shared/format";

interface Movimentacao {
  id: string;
  data: string;
  tipo: "ENTRADA" | "SAIDA";
  pecaCodigo: string;
  pecaDescricao: string;
  quantidade: number;
  valor: number;
  referencia: string;
  responsavel: string;
}

const movimentacoes: Movimentacao[] = [
  {
    id: "01HXYV0000000000000000001",
    data: "2026-05-16T08:42:00Z",
    tipo: "SAIDA",
    pecaCodigo: "FIL-OL-320",
    pecaDescricao: "Filtro de óleo CAT 320D",
    quantidade: 1,
    valor: 184.5,
    referencia: "REQ-2026-0142",
    responsavel: "Maria Almeida",
  },
  {
    id: "01HXYV0000000000000000002",
    data: "2026-05-16T08:42:00Z",
    tipo: "SAIDA",
    pecaCodigo: "OL-15W40",
    pecaDescricao: "Óleo motor 15W40 mineral",
    quantidade: 20,
    valor: 578.0,
    referencia: "REQ-2026-0142",
    responsavel: "Maria Almeida",
  },
  {
    id: "01HXYV0000000000000000003",
    data: "2026-05-15T15:42:00Z",
    tipo: "SAIDA",
    pecaCodigo: "COR-V-50",
    pecaDescricao: "Correia trapezoidal V-50",
    quantidade: 2,
    valor: 156.0,
    referencia: "REQ-2026-0141",
    responsavel: "Maria Almeida",
  },
  {
    id: "01HXYV0000000000000000004",
    data: "2026-05-14T11:15:00Z",
    tipo: "ENTRADA",
    pecaCodigo: "OL-HID-68",
    pecaDescricao: "Óleo hidráulico ISO 68",
    quantidade: 200,
    valor: 4_860.0,
    referencia: "NF 71823 — Lubrax",
    responsavel: "Carlos Souza",
  },
  {
    id: "01HXYV0000000000000000005",
    data: "2026-05-14T08:30:00Z",
    tipo: "SAIDA",
    pecaCodigo: "GRX-3000",
    pecaDescricao: "Graxa multiuso lítio 1Kg",
    quantidade: 4,
    valor: 129.6,
    referencia: "REQ-2026-0140",
    responsavel: "Carlos Souza",
  },
  {
    id: "01HXYV0000000000000000006",
    data: "2026-05-12T09:50:00Z",
    tipo: "ENTRADA",
    pecaCodigo: "DIS-LIX-115",
    pecaDescricao: "Disco de corte aço 115mm",
    quantidade: 100,
    valor: 620.0,
    referencia: "NF 22910 — Norton",
    responsavel: "Carlos Souza",
  },
];

export default function MovimentacoesPage() {
  return (
    <PageContainer>
      <PageHeader
        titulo="Movimentações"
        descricao="Histórico de entradas e saídas do almoxarifado."
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Peça</TableHead>
                <TableHead className="text-right">Quantidade</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead>Referência</TableHead>
                <TableHead>Responsável</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movimentacoes.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDataHora(m.data)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        m.tipo === "ENTRADA"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
                      }
                    >
                      {m.tipo === "ENTRADA" ? (
                        <ArrowDownLeft className="h-3 w-3" />
                      ) : (
                        <ArrowUpRight className="h-3 w-3" />
                      )}
                      {m.tipo === "ENTRADA" ? "Entrada" : "Saída"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {m.pecaCodigo}
                    </div>
                    <div className="text-sm">{m.pecaDescricao}</div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-medium">
                    {m.tipo === "ENTRADA" ? "+" : "−"}
                    {formatNumero(m.quantidade)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoeda(m.valor)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {m.referencia}
                  </TableCell>
                  <TableCell className="text-sm">{m.responsavel}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
