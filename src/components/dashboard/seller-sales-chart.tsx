"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { money } from "@/lib/utils";

export type SellerMonthlySales = { month: string; revenue: number };

export function SellerSalesChart({ data }: { data: SellerMonthlySales[] }) {
  return (
    <div className="h-64 min-w-0 text-base-content/55 sm:h-72" role="img" aria-label="Monthly paid ticket revenue chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="sellerRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.1} vertical={false} />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "currentColor" }} tickMargin={10} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "currentColor" }}
            tickFormatter={(value: number) => value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--color-base-300)",
              backgroundColor: "var(--color-base-100)",
              color: "var(--color-base-content)",
              fontSize: 12
            }}
            formatter={(value) => [money(Number(value)), "Paid revenue"]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#0f766e"
            strokeWidth={2.5}
            fill="url(#sellerRevenueFill)"
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
