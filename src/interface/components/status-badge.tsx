import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StatusMaquina } from "@/domain/maquina/types";
import type { StatusProjeto } from "@/domain/projeto/types";
import type { StatusRequisicao } from "@/domain/requisicao/types";
import type { StatusServico } from "@/domain/servico/types";

const cor = (variante: "neutro" | "info" | "ok" | "atencao" | "perigo") => {
  switch (variante) {
    case "neutro":
      return "bg-muted text-muted-foreground border-transparent";
    case "info":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 border-transparent";
    case "ok":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 border-transparent";
    case "atencao":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 border-transparent";
    case "perigo":
      return "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 border-transparent";
  }
};

export function StatusProjetoBadge({ status }: { status: StatusProjeto }) {
  const map: Record<
    StatusProjeto,
    { label: string; variante: "neutro" | "info" | "ok" | "atencao" | "perigo" }
  > = {
    PLANEJADO: { label: "Planejado", variante: "neutro" },
    EM_ANDAMENTO: { label: "Em andamento", variante: "info" },
    PAUSADO: { label: "Pausado", variante: "atencao" },
    CONCLUIDO: { label: "Concluído", variante: "ok" },
    CANCELADO: { label: "Cancelado", variante: "perigo" },
  };
  const c = map[status];
  return <Badge className={cn("font-medium", cor(c.variante))}>{c.label}</Badge>;
}

export function StatusMaquinaBadge({ status }: { status: StatusMaquina }) {
  const map: Record<
    StatusMaquina,
    { label: string; variante: "neutro" | "info" | "ok" | "atencao" | "perigo" }
  > = {
    DISPONIVEL: { label: "Disponível", variante: "ok" },
    EM_OPERACAO: { label: "Em operação", variante: "info" },
    EM_MANUTENCAO: { label: "Manutenção", variante: "atencao" },
    INATIVA: { label: "Inativa", variante: "perigo" },
  };
  const c = map[status];
  return <Badge className={cn("font-medium", cor(c.variante))}>{c.label}</Badge>;
}

export function StatusRequisicaoBadge({ status }: { status: StatusRequisicao }) {
  const map: Record<
    StatusRequisicao,
    { label: string; variante: "neutro" | "info" | "ok" | "atencao" | "perigo" }
  > = {
    PENDENTE: { label: "Pendente", variante: "atencao" },
    ATENDIDA: { label: "Atendida", variante: "ok" },
    PARCIAL: { label: "Parcial", variante: "info" },
    NEGADA: { label: "Negada", variante: "perigo" },
  };
  const c = map[status];
  return <Badge className={cn("font-medium", cor(c.variante))}>{c.label}</Badge>;
}

export function StatusServicoBadge({ status }: { status: StatusServico }) {
  const map: Record<
    StatusServico,
    { label: string; variante: "neutro" | "info" | "ok" | "atencao" | "perigo" }
  > = {
    EM_ANDAMENTO: { label: "Em andamento", variante: "info" },
    FINALIZADO: { label: "Finalizado", variante: "ok" },
    CANCELADO: { label: "Cancelado", variante: "perigo" },
  };
  const c = map[status];
  return <Badge className={cn("font-medium", cor(c.variante))}>{c.label}</Badge>;
}

export function BarraProgresso({
  percentual,
  className,
}: {
  percentual: number;
  className?: string;
}) {
  const cor =
    percentual >= 100
      ? "bg-rose-500"
      : percentual >= 85
        ? "bg-amber-500"
        : "bg-emerald-500";
  return (
    <div className={cn("h-1.5 w-full rounded-full bg-muted overflow-hidden", className)}>
      <div
        className={cn("h-full transition-all", cor)}
        style={{ width: `${Math.min(percentual, 100)}%` }}
      />
    </div>
  );
}
