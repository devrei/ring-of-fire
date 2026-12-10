"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatNumber, regionName } from "@/lib/names";
import { type Filter, filterWhere } from "@/lib/filter";
import { useQuery } from "@/lib/useQuery";

import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";

type Row = { region: string; n: number };

// `region` is the country or sea area USGS names in each quake's place.
// Regions are compared with each other, so the region part of the filter is
// left out (the selected one is highlighted instead).
const sql = (filter: Filter) => `
  SELECT region, count(*) AS n FROM quakes ${filterWhere(filter, { skipRegion: true })}
  GROUP BY 1 ORDER BY 2 DESC LIMIT 10
`;

export function TopRegions(props: { filter: Filter; onSelect: (region: string) => void }) {
  const t = useTranslations("regions");
  const tc = useTranslations("chart");
  const locale = useLocale();
  const q = useQuery<Row>(sql(props.filter));
  const rows = (q.status === "done" ? q.rows : []).map((r) => ({ ...r, label: regionName(r.region, locale) }));
  return (
    <ChartCard
      title={t("title")}
      note={t("note")}
      status={q.status}
      error={q.status === "error" ? q.message : undefined}
      table={{ headers: [t("region"), tc("earthquakes")], rows: rows.map((r) => [r.label, r.n]) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid horizontal={false} stroke="var(--grid)" />
          <XAxis
            type="number"
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatNumber(v, locale)}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={130}
            tick={{ fill: "var(--text-primary)", fontSize: 13 }}
            tickLine={false}
            axisLine={{ stroke: "var(--axis)" }}
          />
          <Tooltip cursor={{ fill: "var(--hover)" }} content={<ChartTooltip />} />
          <Bar
            dataKey="n"
            fill="var(--series-1)"
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
            cursor="pointer"
            onClick={(_, index) => props.onSelect(rows[index].region)}
          >
            {/* With a region selected, the others step back so it stands out. */}
            {rows.map((r) => (
              <Cell key={r.region} fill="var(--series-1)" fillOpacity={!props.filter.region || r.region === props.filter.region ? 1 : 0.35} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
