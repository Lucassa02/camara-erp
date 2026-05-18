"use client";

import Link from "next/link";
import {
  ClipboardCheck,
  ClipboardList,
  FolderPlus,
  PlayCircle,
  Receipt,
  Square,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Atividade, TipoAtividade } from "@/domain/atividade/types";
import { formatMoeda } from "@/shared/format";

interface ConfigTipo {
  icone: LucideIcon;
  cor: string;
}

const CONFIG: Record<TipoAtividade, ConfigTipo> = {
  SERVICO_INICIADO: {
    icone: PlayCircle,
    cor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  SERVICO_FINALIZADO: {
    icone: Square,
    cor: "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300",
  },
  CHECKLIST_REALIZADO: {
    icone: ClipboardCheck,
    cor: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  REQUISICAO_ATENDIDA: {
    icone: ClipboardList,
    cor: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  },
  REQUISICAO_ABERTA: {
    icone: ClipboardList,
    cor: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
  NF_LANCADA: {
    icone: Receipt,
    cor: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  PROJETO_CRIADO: {
    icone: FolderPlus,
    cor: "bg-primary/10 text-primary",
  },
  MANUTENCAO_AGENDADA: {
    icone: Wrench,
    cor: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
};

function tempoRelativo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `${min}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export function TimelineAtividade({
  atividades,
  vazioRotulo = "Sem atividade recente",
}: {
  atividades: Atividade[];
  vazioRotulo?: string;
}) {
  if (atividades.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
        <Truck className="h-4 w-4 mr-2 opacity-40" />
        {vazioRotulo}
      </div>
    );
  }

  return (
    <ol className="relative space-y-3">
      <span
        aria-hidden
        className="absolute left-[18px] top-2 bottom-2 w-px bg-border"
      />
      {atividades.map((a) => {
        const cfg = CONFIG[a.tipo];
        const Icone = cfg.icone;
        return (
          <li key={a.id} className="relative flex gap-3">
            <div
              className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center shrink-0 ring-4 ring-card",
                cfg.cor,
              )}
            >
              <Icone className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium leading-tight">
                    {a.titulo}
                  </div>
                  {a.descricao && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {a.descricao}
                    </div>
                  )}
                  {a.projetoId && a.projetoNome && (
                    <Link
                      href={`/admin/projetos/${a.projetoId}`}
                      className="text-[11px] text-primary hover:underline mt-1 inline-block truncate max-w-full"
                    >
                      {a.projetoNome}
                    </Link>
                  )}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums shrink-0 mt-0.5">
                  {tempoRelativo(a.ocorridoEm)}
                </div>
              </div>
              {a.valor && (
                <div className="mt-1 text-xs font-medium tabular-nums">
                  {formatMoeda(a.valor)}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
