"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { maquinasPesadas } from "@/infrastructure/mock-data/maquinas";

const CORES = {
  EM_OPERACAO: "var(--chart-1)",
  DISPONIVEL: "var(--chart-3)",
  EM_MANUTENCAO: "var(--chart-4)",
  INATIVA: "var(--chart-5)",
} as const;

const ROTULOS = {
  EM_OPERACAO: "Em operação",
  DISPONIVEL: "Disponível",
  EM_MANUTENCAO: "Manutenção",
  INATIVA: "Inativa",
} as const;

export function GraficoOperacao() {
  const counts = maquinasPesadas.reduce<Record<string, number>>((acc, m) => {
    acc[m.status] = (acc[m.status] ?? 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(counts).map(([status, value]) => ({
    name: ROTULOS[status as keyof typeof ROTULOS] ?? status,
    value,
    status,
  }));

  const total = data.reduce((a, b) => a + b.value, 0);

  return (
    <div className="flex items-center gap-4">
      <div className="h-32 w-32 shrink-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={36}
              outerRadius={56}
              paddingAngle={2}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((d) => (
                <Cell
                  key={d.status}
                  fill={CORES[d.status as keyof typeof CORES] ?? "var(--muted)"}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <div className="text-2xl font-semibold tabular-nums leading-none">
            {total}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
            máquinas
          </div>
        </div>
      </div>
      <div className="flex-1 space-y-1.5 text-xs">
        {data.map((d) => (
          <div key={d.status} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{
                background: CORES[d.status as keyof typeof CORES] ?? "var(--muted)",
              }}
            />
            <span className="flex-1">{d.name}</span>
            <span className="tabular-nums font-medium">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
