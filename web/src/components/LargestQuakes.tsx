"use client";

import { useLocale, useTranslations } from "next-intl";

import { formatDate, formatNumber, placeName, regionName } from "@/lib/names";
import { type Filter, filterWhere } from "@/lib/filter";
import { useQuery } from "@/lib/useQuery";

import { Panel } from "./ui/Panel";
import table from "./ui/table.module.css";
import { TableSkeleton } from "./ui/Skeleton";

type Row = { day: string; mag: number; depth: number; place: string };

/** The ten strongest earthquakes in the selection: a table, because exact values matter here. */
export function LargestQuakes({ filter }: { filter: Filter }) {
  const t = useTranslations("largest");
  const tc = useTranslations("chart");
  const tp = useTranslations("place");
  const locale = useLocale();
  const q = useQuery<Row>(`
    SELECT strftime(time, '%Y-%m-%d') AS day, mag, depth_km AS depth, place
    FROM quakes ${filterWhere(filter)} ORDER BY mag DESC, time LIMIT 10
  `);
  return (
    <Panel title={filter.region ? t("titleIn", { region: regionName(filter.region, locale) }) : t("title")}>
      {q.status === "loading" && <TableSkeleton label={tc("loading")} rows={10} />}
      {q.status === "error" && <p className={table.status}>{tc("error", { message: q.message })}</p>}
      {q.status === "done" && (
        <div className={table.scroll}>
          <table className={table.table}>
            <thead>
              <tr>
                <th>{t("date")}</th>
                <th className={table.num}>{t("magnitude")}</th>
                <th className={table.num}>{t("depth")}</th>
                <th className={table.gap}>{t("place")}</th>
              </tr>
            </thead>
            <tbody>
              {q.rows.map((r) => (
                <tr key={`${r.day}-${r.place}`}>
                  <td className={table.nowrap}>{formatDate(r.day, locale)}</td>
                  <td className={`${table.num} ${table.strong}`}>{formatNumber(r.mag, locale, 1)}</td>
                  <td className={table.num}>{t("km", { km: formatNumber(Math.round(r.depth), locale) })}</td>
                  <td className={table.gap}>{placeName(r.place, locale, tp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
