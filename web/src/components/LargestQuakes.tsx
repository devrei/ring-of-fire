"use client";

import { useLocale, useTranslations } from "next-intl";

import { formatDate, formatNumber, placeName, regionName } from "@/lib/names";
import { type Filter, filterWhere } from "@/lib/filter";
import { useQuery } from "@/lib/useQuery";

type Row = { day: string; mag: number; depth: number; place: string };

/** The ten strongest earthquakes in the selection: a table, because exact values matter here. */
export function LargestQuakes({ filter }: { filter: Filter }) {
  const t = useTranslations("largest");
  const tc = useTranslations("chart");
  const tp = useTranslations("place");
  const locale = useLocale();
  const q = useQuery<Row>(`
    SELECT strftime(time, '%Y-%m-%d') AS day, mag, depth_km AS depth, place
    FROM quakes ${filterWhere(filter)} ORDER BY mag DESC, time DESC LIMIT 10
  `);
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-1)] p-5 flex flex-col gap-3">
      <h3 className="text-lg font-semibold">
        {filter.region ? t("titleIn", { region: regionName(filter.region, locale) }) : t("title")}
      </h3>
      {q.status === "loading" && <p className="text-sm text-[var(--text-secondary)]">{tc("loading")}</p>}
      {q.status === "error" && <p className="text-sm">{tc("error", { message: q.message })}</p>}
      {q.status === "done" && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[var(--text-secondary)]">
              <tr>
                <th className="text-start font-medium py-2">{t("date")}</th>
                <th className="text-end font-medium py-2">{t("magnitude")}</th>
                <th className="text-end font-medium py-2">{t("depth")}</th>
                <th className="text-start font-medium py-2 ps-6">{t("place")}</th>
              </tr>
            </thead>
            <tbody>
              {q.rows.map((r) => (
                <tr key={`${r.day}-${r.place}`} className="border-t border-[var(--line)]">
                  <td className="py-2 whitespace-nowrap">{formatDate(r.day, locale)}</td>
                  <td className="py-2 text-end font-semibold tabular-nums">{formatNumber(r.mag, locale, 1)}</td>
                  <td className="py-2 text-end tabular-nums whitespace-nowrap">
                    {t("km", { km: formatNumber(Math.round(r.depth), locale) })}
                  </td>
                  <td className="py-2 ps-6">{placeName(r.place, locale, tp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
