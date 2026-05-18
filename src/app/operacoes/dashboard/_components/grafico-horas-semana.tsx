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

const dados = [
  { dia: "Seg", horas: 8.5 },
  { dia: "Ter", horas: 9.2 },
  { dia: "Qua", horas: 7.8 },
  { dia: "Qui", horas: 10.1 },
  { dia: "Sex", horas: 9.6 },
  { dia: "Sáb", horas: 6.0 },
  { dia: "Dom", horas: 0 },
];

export function GraficoHorasSemana() {
  const total = dados.reduce((a, d) => a + d.horas, 0);
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Horas na semana
          </div>
          <div className="text-2xl font-semibold tabular-nums">
            {total.toFixed(1)} h
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          média {(total / 7).toFixed(1)}h/dia
        </div>
      </div>
      <div className="h-44 w-full min-w-0 overflow-hidden">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={dados}
            margin={{ top: 4, right: 4, left: -22, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="dia"
              stroke="var(--muted-foreground)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.4 }}
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                fontSize: "12px",
              }}
              formatter={(v) => `${v} h`}
            />
            <Bar dataKey="horas" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
