"use client";

import { useState } from "react";
import { AlertTriangle, Check, MinusCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  type ItemChecklist,
  type StatusItemChecklist,
  TEMPLATE_CHECKLIST,
} from "@/domain/checklist/types";

export type EstadoItem = Omit<ItemChecklist, "status"> & {
  status: StatusItemChecklist | "PENDENTE";
};

export interface ChecklistFormProps {
  itens?: EstadoItem[];
  onChange?: (itens: EstadoItem[]) => void;
}

export function novoChecklist(): EstadoItem[] {
  return TEMPLATE_CHECKLIST.map((t) => ({ ...t, status: "PENDENTE" }));
}

export function ChecklistForm({ itens, onChange }: ChecklistFormProps) {
  const [estado, setEstado] = useState<EstadoItem[]>(
    itens ?? novoChecklist(),
  );

  function atualizar(id: string, mudanca: Partial<EstadoItem>) {
    const novo = estado.map((it) =>
      it.id === id ? { ...it, ...mudanca } : it,
    );
    setEstado(novo);
    onChange?.(novo);
  }

  return (
    <div className="space-y-2">
      {estado.map((it) => (
        <ItemChecklistRow key={it.id} item={it} onChange={atualizar} />
      ))}
    </div>
  );
}

function ItemChecklistRow({
  item,
  onChange,
}: {
  item: EstadoItem;
  onChange: (id: string, mudanca: Partial<EstadoItem>) => void;
}) {
  const isOk = item.status === "OK";
  const isFalha = item.status === "FALHA";
  const isNA = item.status === "NAO_APLICA";

  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-all",
        isOk && "border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20",
        isFalha && "border-rose-300 bg-rose-50/60 dark:bg-rose-950/20",
        isNA && "border-muted bg-muted/30",
        !isOk && !isFalha && !isNA && "border-border hover:border-border/80",
      )}
    >
      <div className="flex items-start gap-3">
        <StatusIcon status={item.status} />
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm leading-tight">{item.titulo}</div>
          {item.descricao && (
            <div className="text-xs text-muted-foreground mt-0.5">
              {item.descricao}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <BotaoStatus
            ativo={isOk}
            variante="ok"
            onClick={() => onChange(item.id, { status: "OK", observacao: undefined })}
          >
            OK
          </BotaoStatus>
          <BotaoStatus
            ativo={isFalha}
            variante="falha"
            onClick={() => onChange(item.id, { status: "FALHA" })}
          >
            Falha
          </BotaoStatus>
          <BotaoStatus
            ativo={isNA}
            variante="na"
            onClick={() => onChange(item.id, { status: "NAO_APLICA", observacao: undefined })}
          >
            N/A
          </BotaoStatus>
        </div>
      </div>
      {isFalha && (
        <div className="mt-2 pl-9">
          <Input
            placeholder="Descreva a falha (obrigatório)"
            value={item.observacao ?? ""}
            onChange={(e) => onChange(item.id, { observacao: e.target.value })}
            className="h-8 text-xs"
          />
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: EstadoItem["status"] }) {
  if (status === "OK") {
    return (
      <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
        <Check className="h-3.5 w-3.5" />
      </div>
    );
  }
  if (status === "FALHA") {
    return (
      <div className="h-6 w-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
        <AlertTriangle className="h-3.5 w-3.5" />
      </div>
    );
  }
  if (status === "NAO_APLICA") {
    return (
      <div className="h-6 w-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center shrink-0">
        <MinusCircle className="h-3.5 w-3.5" />
      </div>
    );
  }
  return (
    <div className="h-6 w-6 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center shrink-0">
      <X className="h-3 w-3 text-muted-foreground/40" />
    </div>
  );
}

function BotaoStatus({
  ativo,
  variante,
  onClick,
  children,
}: {
  ativo: boolean;
  variante: "ok" | "falha" | "na";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const baseCor = {
    ok: ativo
      ? "bg-emerald-500 text-white border-emerald-500"
      : "text-emerald-700 dark:text-emerald-400 border-border hover:border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30",
    falha: ativo
      ? "bg-rose-500 text-white border-rose-500"
      : "text-rose-700 dark:text-rose-400 border-border hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30",
    na: ativo
      ? "bg-muted-foreground text-background border-muted-foreground"
      : "text-muted-foreground border-border hover:bg-muted",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors",
        baseCor[variante],
      )}
    >
      {children}
    </button>
  );
}

export function calcularResultado(itens: EstadoItem[]): {
  pendentes: number;
  falhas: number;
  ok: number;
  na: number;
  podeFinalizar: boolean;
  resultado: "APROVADO" | "REPROVADO" | "COM_RESSALVAS";
  falhasSemObservacao: number;
} {
  const pendentes = itens.filter((i) => i.status === "PENDENTE").length;
  const falhas = itens.filter((i) => i.status === "FALHA").length;
  const ok = itens.filter((i) => i.status === "OK").length;
  const na = itens.filter((i) => i.status === "NAO_APLICA").length;
  const falhasSemObservacao = itens.filter(
    (i) => i.status === "FALHA" && !(i.observacao && i.observacao.trim()),
  ).length;
  const podeFinalizar = pendentes === 0 && falhasSemObservacao === 0;
  const resultado =
    falhas === 0 ? "APROVADO" : falhas <= 2 ? "COM_RESSALVAS" : "REPROVADO";
  return { pendentes, falhas, ok, na, podeFinalizar, resultado, falhasSemObservacao };
}
