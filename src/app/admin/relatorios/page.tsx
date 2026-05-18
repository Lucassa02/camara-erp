"use client";

import { useState } from "react";
import {
  Download,
  Eye,
  FileBarChart,
  FileText,
  PieChart,
  TrendingUp,
  Users,
  Wrench,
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
import {
  gerarRelatorioConsumoAlmoxarifado,
  gerarRelatorioCustosClientes,
  gerarRelatorioManutencaoPreventiva,
  gerarRelatorioMargemProjetos,
  gerarRelatorioOperarios,
  gerarRelatorioProdutividadeMaquinas,
} from "@/shared/pdf-generators";

type Relatorio = {
  id: string;
  icone: typeof FileBarChart;
  titulo: string;
  descricao: string;
  periodo: string;
  preview: string;
  gerar: () => void;
};

const relatorios: Relatorio[] = [
  {
    id: "margem",
    icone: FileBarChart,
    titulo: "Margem por projeto",
    descricao: "Orçado vs realizado, margem absoluta e percentual.",
    periodo: "Mensal",
    preview:
      "Apresenta receita estimada, custos consolidados, margem absoluta (R$) e percentual por projeto em andamento. Inclui ranking dos 5 mais e menos rentáveis.",
    gerar: gerarRelatorioMargemProjetos,
  },
  {
    id: "produtividade",
    icone: TrendingUp,
    titulo: "Produtividade por máquina",
    descricao: "Horas trabalhadas, ociosidade e custo por hora-máquina.",
    periodo: "Mensal",
    preview:
      "Para cada máquina pesada: horas operadas no período, horas paradas, custo médio por hora trabalhada, manutenções no período e disponibilidade efetiva.",
    gerar: gerarRelatorioProdutividadeMaquinas,
  },
  {
    id: "almoxarifado",
    icone: PieChart,
    titulo: "Consumo de almoxarifado",
    descricao: "Peças mais requisitadas, giro de estoque e ruptura.",
    periodo: "Trimestral",
    preview:
      "Top 20 peças consumidas, valor total movimentado, taxa de ruptura (requisições não atendidas), giro médio por categoria.",
    gerar: gerarRelatorioConsumoAlmoxarifado,
  },
  {
    id: "clientes",
    icone: FileText,
    titulo: "Custos por cliente",
    descricao: "Ranking de clientes por volume contratado e margem média.",
    periodo: "Anual",
    preview:
      "Volume bruto contratado, custos diretos, margem média e dias médios de pagamento por cliente nos últimos 12 meses.",
    gerar: gerarRelatorioCustosClientes,
  },
  {
    id: "manutencao",
    icone: Wrench,
    titulo: "Manutenção preventiva",
    descricao: "Previsão da próxima parada técnica por máquina.",
    periodo: "Quinzenal",
    preview:
      "Calendário consolidado: máquinas com horímetro próximo ao intervalo de manutenção. Identifica urgências (>80%) e equipamentos a programar.",
    gerar: gerarRelatorioManutencaoPreventiva,
  },
  {
    id: "operarios",
    icone: Users,
    titulo: "Produtividade dos operários",
    descricao: "Horas, serviços e situação da CNH por operador.",
    periodo: "Mensal",
    preview:
      "Horas trabalhadas, número de serviços executados, status da CNH (vigente / a vencer / vencida) e ranking de produtividade da equipe.",
    gerar: gerarRelatorioOperarios,
  },
];

export default function RelatoriosPage() {
  const [visualizando, setVisualizando] = useState<Relatorio | null>(null);

  function baixar(r: Relatorio) {
    try {
      r.gerar();
      toast.success(`${r.titulo} gerado.`, {
        description: "O PDF foi baixado para sua pasta de downloads.",
      });
    } catch (e) {
      toast.error("Não foi possível gerar o PDF.", {
        description: String((e as Error).message ?? e),
      });
    }
  }

  return (
    <PageContainer>
      <PageHeader
        titulo="Relatórios"
        descricao="Modelos gerenciais para diretoria e auditoria — clique e baixe."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  Detalhes
                </Button>
                <Button size="sm" onClick={() => baixar(r)}>
                  <Download className="h-4 w-4" />
                  Baixar PDF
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
                <div className="rounded-md border border-primary/30 bg-primary/[0.04] p-4 text-sm">
                  <div className="font-medium mb-1">Pronto para baixar</div>
                  <p className="text-muted-foreground text-xs">
                    O PDF é gerado em segundos com os dados atuais do sistema, identidade visual da Câmara, KPIs, gráficos e tabelas detalhadas.
                  </p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setVisualizando(null)}
                  >
                    Fechar
                  </Button>
                  <Button
                    onClick={() => {
                      baixar(visualizando);
                      setVisualizando(null);
                    }}
                  >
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
