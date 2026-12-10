"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatDate, formatNumber, regionName } from "@/lib/names";
import { type Filter, filterWhere } from "@/lib/filter";
import { useQuery } from "@/lib/useQuery";

import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";

type Row = { year: number; n: number; last: string };

// One row per year; `last` is the newest quake in the selection, so the
// current, unfinished year can be labelled as partial.
const sql = (filter: Filter) => `
  SELECT year(time) AS year, count(*) AS n,
         strftime(max(max(time)) OVER (), '%Y-%m-%d') AS last
  FROM quakes ${filterWhere(filter)} GROUP BY 1 ORDER BY 1
`;

export function QuakesPerYear({ filter }: { filter: Filter }) {
  const t = useTranslations("perYear");
  const tc = useTranslations("chart");
  const locale = useLocale();
  const q = useQuery<Row>(sql(filter));
  const rows = q.status === "done" ? q.rows : [];
  const last = rows.at(-1);
  const where = filter.region ? regionName(filter.region, locale) : null;
  // Label the unfinished year so a short bar is not read as a quiet year.
  const data = rows.map((r) => ({ ...r, label: r === last ? `${r.year}*` : String(r.year) }));
  return (
    <ChartCard
      title={where ? t("titleIn", { region: where }) : t("title")}
      note={last ? t("note", { where: where ?? t("worldwide"), last: formatDate(last.last, locale), year: last.year }) : ""}
      status={q.status}
      error={q.status === "error" ? q.message : undefined}
      table={{ headers: [t("year"), tc("earthquakes")], rows: data.map((r) => [r.label, r.n]) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "var(--axis)" }}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(v: number) => formatNumber(v, locale)}
          />
          <Tooltip cursor={{ fill: "var(--hover)" }} content={<ChartTooltip />} />
          <Bar dataKey="n" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
