import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  titulo: string;
  valor: string;
  hint?: string;
  icone: LucideIcon;
  tendencia?: { valor: number; rotulo: string };
  acento?: "default" | "azul" | "verde" | "ambar" | "vermelho";
}

const ACENTOS = {
  default: "bg-muted text-muted-foreground",
  azul: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  verde: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  ambar: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  vermelho: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

export function StatCard({
  titulo,
  valor,
  hint,
  icone: Icone,
  tendencia,
  acento = "default",
}: StatCardProps) {
  const subiu = tendencia && tendencia.valor >= 0;
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {titulo}
            </div>
            <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">
              {valor}
            </div>
            {hint && (
              <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
            )}
          </div>
          <div
            className={cn(
              "h-10 w-10 rounded-md flex items-center justify-center shrink-0",
              ACENTOS[acento],
            )}
          >
            <Icone className="h-5 w-5" />
          </div>
        </div>
        {tendencia && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                subiu ? "text-emerald-600" : "text-rose-600",
              )}
            >
              {subiu ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(tendencia.valor).toFixed(1)}%
            </span>
            <span className="text-muted-foreground">{tendencia.rotulo}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
