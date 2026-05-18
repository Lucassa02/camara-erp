"use client";

import { useState } from "react";
import {
  Download,
  Eye,
  FileBarChart,
  FileText,
  PieChart,
  TrendingUp,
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PageContainer,
  PageHeader,
} from "@/interface/layout/page-header";

const relatorios = [
  {
    id: "margem",
    icone: FileBarChart,
    titulo: "Margem por projeto",
    descricao: "Orçado vs realizado, margem absoluta e percentual.",
    periodo: "Mensal",
    preview:
      "Apresenta receita estimada, custos consolidados, margem absoluta (R$) e percentual por projeto em andamento. Inclui ranking dos 5 mais e menos rentáveis.",
  },
  {
    id: "produtividade",
    icone: TrendingUp,
    titulo: "Produtividade por máquina",
    descricao: "Horas trabalhadas, ociosidade e custo por hora-máquina.",
    periodo: "Mensal",
    preview:
      "Para cada máquina pesada: horas operadas no período, horas paradas, custo médio por hora trabalhada, manutenções no período e disponibilidade efetiva.",
  },
  {
    id: "almoxarifado",
    icone: PieChart,
    titulo: "Consumo de almoxarifado",
    descricao: "Peças mais requisitadas, giro de estoque e ruptura.",
    periodo: "Trimestral",
    preview:
      "Top 20 peças consumidas, valor total movimentado, taxa de ruptura (requisições não atendidas), giro médio por categoria.",
  },
  {
    id: "clientes",
    icone: FileText,
    titulo: "Custos por cliente",
    descricao: "Ranking de clientes por volume contratado e margem média.",
    periodo: "Anual",
    preview:
      "Volume bruto contratado, custos diretos, margem média e dias médios de pagamento por cliente nos últimos 12 meses.",
  },
];

export default function RelatoriosPage() {
  const [visualizando, setVisualizando] = useState<
    (typeof relatorios)[number] | null
  >(null);

  function baixarPDF(titulo: string) {
    toast.success(`Gerando PDF: ${titulo}...`, {
      description: "O download iniciará em instantes.",
    });
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Relatórios"
        descricao="Modelos gerenciais para diretoria e auditoria."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {relatorios.map((r) => (
          <Card
            key={r.id}
            className="hover:border-primary/40 transition-colors"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                  <r.icone className="h-5 w-5" />
                </div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground border border-border rounded px-2 py-0.5">
                  {r.periodo}
                </span>
              </div>
              <CardTitle className="text-base mt-3">{r.titulo}</CardTitle>
              <CardDescription>{r.descricao}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVisualizando(r)}
                >
                  <Eye className="h-4 w-4" />
                  Visualizar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => baixarPDF(r.titulo)}
                >
                  <Download className="h-4 w-4" />
                  PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={Boolean(visualizando)}
        onOpenChange={(o) => !o && setVisualizando(null)}
      >
        <DialogContent className="max-w-2xl">
          {visualizando && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <visualizando.icone className="h-5 w-5" />
                  {visualizando.titulo}
                </DialogTitle>
                <DialogDescription>{visualizando.descricao}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="rounded-md bg-muted/50 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">
                    O que inclui
                  </div>
                  <p>{visualizando.preview}</p>
                </div>
                <div className="rounded-md border border-dashed border-border p-6 text-center text-muted-foreground">
                  <FileBarChart className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <div className="text-sm font-medium text-foreground">
                    Pré-visualização disponível após conexão com backend
                  </div>
                  <div className="text-xs mt-1">
                    O relatório será renderizado aqui com gráficos interativos.
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setVisualizando(null)}
                  >
                    Fechar
                  </Button>
                  <Button onClick={() => baixarPDF(visualizando.titulo)}>
                    <Download className="h-4 w-4" />
                    Baixar PDF
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
