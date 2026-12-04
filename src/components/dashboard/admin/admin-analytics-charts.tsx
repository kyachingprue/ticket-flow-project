"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatCurrencyMinorAmount, getCurrencyMinorUnitDigits } from "@/lib/currency";

const chartColors = ["#0f766e", "#4f46e5", "#d97706", "#db2777", "#0284c7", "#65a30d"];
const panelClass = "rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6";
const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--color-base-300)",
  backgroundColor: "var(--color-base-100)",
  color: "var(--color-base-content)",
  fontSize: 12
};

type SeriesPoint = Record<string, string | number>;
type CountPoint = { month: string; count: number };
type Breakdown = { name: string; value: number };

function ChartHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-primary">{eyebrow}</p>
      <h2 className="mt-1 text-lg font-black">{title}</h2>
    </div>
  );
}

function BreakdownChart({ data, label }: { data: Breakdown[]; label: string }) {
  return (
    <div className="h-64 min-w-0 text-base-content/55" role="img" aria-label={label}>
      {data.length === 0 ? (
        <div className="grid h-full place-items-center text-sm text-base-content/50">No data to display yet.</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
              {data.map((item, index) => (
                <Cell key={item.name} fill={chartColors[index % chartColors.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [Number(value).toLocaleString("en-BD"), label]} />
            <Legend verticalAlign="bottom" height={28} formatter={(value: string) => value} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function AdminAnalyticsCharts({
  revenue,
  currencies,
  bookings,
  newUsers,
  bookingStatuses,
  userRoles,
  tripStatuses
}: {
  revenue: SeriesPoint[];
  currencies: string[];
  bookings: CountPoint[];
  newUsers: CountPoint[];
  bookingStatuses: Breakdown[];
  userRoles: Breakdown[];
  tripStatuses: Breakdown[];
}) {
  return (
    <div className="mt-6 grid min-w-0 gap-5 xl:grid-cols-2">
      <section className={panelClass}>
        <ChartHeading eyebrow="Financial performance" title="Paid revenue by month" />
        <p className="mt-1 text-xs text-base-content/50">Last 12 months · separate series for each currency</p>
        <div className="mt-4 h-72 min-w-0 text-base-content/55" role="img" aria-label="Monthly paid revenue by currency">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="currentColor" strokeOpacity={0.1} vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "currentColor" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "currentColor" }} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value, name) => [
                  formatCurrencyMinorAmount(
                    Number(value) * (10 ** getCurrencyMinorUnitDigits(String(name))),
                    String(name)
                  ),
                  `${String(name)} revenue`
                ]}
              />
              <Legend />
              {currencies.map((currency, index) => (
                <Bar key={currency} dataKey={currency} stackId="revenue" fill={chartColors[index % chartColors.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={panelClass}>
        <ChartHeading eyebrow="Platform activity" title="Bookings and new accounts" />
        <p className="mt-1 text-xs text-base-content/50">Monthly totals · last 12 months</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold text-base-content/55">Bookings</p>
            <div className="h-56 min-w-0 text-base-content/55" role="img" aria-label="Monthly bookings">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bookings} margin={{ top: 8, right: 5, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "currentColor" }} interval={2} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "currentColor" }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="count" name="Bookings" stroke={chartColors[0]} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold text-base-content/55">New accounts</p>
            <div className="h-56 min-w-0 text-base-content/55" role="img" aria-label="Monthly new accounts">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={newUsers} margin={{ top: 8, right: 5, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "currentColor" }} interval={2} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "currentColor" }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="count" name="New accounts" stroke={chartColors[1]} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      <section className={panelClass}>
        <ChartHeading eyebrow="Booking health" title="Booking status" />
        <p className="mt-1 text-xs text-base-content/50">All bookings across the platform</p>
        <div className="mt-4"><BreakdownChart data={bookingStatuses} label="Bookings by status" /></div>
      </section>

      <section className={panelClass}>
        <ChartHeading eyebrow="Platform footprint" title="Accounts and trip status" />
        <p className="mt-1 text-xs text-base-content/50">People by role and published inventory by status</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold text-base-content/55">Accounts by role</p>
            <BreakdownChart data={userRoles} label="User accounts by role" />
          </div>
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold text-base-content/55">Trips by status</p>
            <BreakdownChart data={tripStatuses} label="Trips by status" />
          </div>
        </div>
      </section>
    </div>
  );
}
