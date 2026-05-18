"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { requisicoes } from "@/infrastructure/mock-data/requisicoes";
import { formatMoeda } from "@/shared/format";

export function GraficoTopConsumo() {
  const map = new Map<string, { codigo: string; valor: number }>();
  requisicoes.forEach((r) => {
    r.itens.forEach((it) => {
      const c = map.get(it.pecaCodigo) ?? { codigo: it.pecaCodigo, valor: 0 };
      c.valor += it.quantidadeAtendida * it.custoUnitario;
      map.set(it.pecaCodigo, c);
    });
  });
  const top = Array.from(map.values())
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 6);

  return (
    <div className="h-56 w-full min-w-0 overflow-hidden">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={top}
          margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />
          <XAxis
            dataKey="codigo"
            stroke="var(--muted-foreground)"
            fontSize={9}
            tickLine={false}
            axisLine={false}
            angle={-15}
            textAnchor="end"
            height={45}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 100).toFixed(0)}h`}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.4 }}
            contentStyle={{
              backgroundColor: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              fontSize: "12px",
            }}
            formatter={(v) => formatMoeda(Number(v))}
          />
          <Bar dataKey="valor" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
