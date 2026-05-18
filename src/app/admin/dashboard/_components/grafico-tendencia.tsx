"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoeda } from "@/shared/format";

interface Item {
  mes: string;
  Receita: number;
  Custo: number;
}

const dados: Item[] = [
  { mes: "Jan", Receita: 285_000, Custo: 198_400 },
  { mes: "Fev", Receita: 312_500, Custo: 224_100 },
  { mes: "Mar", Receita: 298_800, Custo: 209_600 },
  { mes: "Abr", Receita: 358_900, Custo: 261_200 },
  { mes: "Mai", Receita: 412_300, Custo: 298_750 },
];

export function GraficoTendenciaFinanceira() {
  return (
    <div className="h-64 w-full min-w-0 overflow-hidden">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart
          data={dados}
          margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="gRec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gCus" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />
          <XAxis
            dataKey="mes"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              fontSize: "12px",
            }}
            formatter={(v) => formatMoeda(Number(v))}
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: "12px", paddingTop: "4px" }}
          />
          <Area
            type="monotone"
            dataKey="Receita"
            stroke="var(--chart-2)"
            strokeWidth={2}
            fill="url(#gRec)"
          />
          <Area
            type="monotone"
            dataKey="Custo"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#gCus)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
