"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { notasFiscais } from "@/infrastructure/mock-data/notas-fiscais";
import { formatMoeda } from "@/shared/format";
import type { TipoNotaFiscal } from "@/domain/nota-fiscal/types";

const CORES: Record<TipoNotaFiscal, string> = {
  COMBUSTIVEL: "var(--chart-1)",
  HOSPEDAGEM: "var(--chart-2)",
  ALIMENTACAO: "var(--chart-3)",
  PEDAGIO: "var(--chart-4)",
  MANUTENCAO: "var(--chart-5)",
  OUTROS: "var(--muted-foreground)",
};

const ROTULOS: Record<TipoNotaFiscal, string> = {
  COMBUSTIVEL: "Combustível",
  HOSPEDAGEM: "Hospedagem",
  ALIMENTACAO: "Alimentação",
  PEDAGIO: "Pedágio",
  MANUTENCAO: "Manutenção",
  OUTROS: "Outros",
};

export function GraficoTiposNF() {
  const porTipo = notasFiscais.reduce<Record<string, number>>((acc, n) => {
    acc[n.tipo] = (acc[n.tipo] ?? 0) + n.valor;
    return acc;
  }, {});
  const data = Object.entries(porTipo)
    .map(([tipo, value]) => ({
      tipo,
      name: ROTULOS[tipo as TipoNotaFiscal] ?? tipo,
      value,
    }))
    .sort((a, b) => b.value - a.value);
  const total = data.reduce((a, d) => a + d.value, 0);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="h-40 w-40 shrink-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={1}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d) => (
                <Cell
                  key={d.tipo}
                  fill={CORES[d.tipo as TipoNotaFiscal] ?? "var(--muted)"}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                fontSize: "12px",
              }}
              formatter={(v) => formatMoeda(Number(v))}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-base font-semibold tabular-nums leading-tight">
            {formatMoeda(total)}
          </div>
        </div>
      </div>
      <div className="flex-1 w-full space-y-1.5 text-xs">
        {data.map((d) => (
          <div key={d.tipo} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm shrink-0"
              style={{
                background: CORES[d.tipo as TipoNotaFiscal] ?? "var(--muted)",
              }}
            />
            <span className="flex-1 truncate">{d.name}</span>
            <span className="tabular-nums font-medium">
              {formatMoeda(d.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
