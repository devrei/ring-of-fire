"use client";

// The 10 strongest earthquakes since 2000, joined to NOAA's records of what
// they cost in lives and money (made by ringfire/impact.py; see its notes on
// how the two agencies' records are matched).

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { formatDate, formatNumber, formatUsd, placeName } from "@/lib/names";

import { Panel } from "./ui/Panel";
import table from "./ui/table.module.css";
import { TableSkeleton } from "./ui/Skeleton";

type Impact = {
  usgs_id: string;
  day: string;
  mag: number;
  depth_km: number;
  place: string;
  deaths: number | null;
  damage_musd: number | null;
  tsunami: boolean | null;
};

export function ImpactTable() {
  const t = useTranslations("impact");
  const tl = useTranslations("largest");
  const tp = useTranslations("place");
  const tc = useTranslations("chart");
  const locale = useLocale();
  const [rows, setRows] = useState<Impact[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/impact.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d: { quakes: Impact[] }) => setRows(d.quakes))
      .catch((e: unknown) => setError(String(e)));
  }, []);

  const money = (m: number | null) => (m === null ? t("none") : formatUsd(m, locale));

  return (
    <Panel title={t("title")} note={t("note")}>
      {error && <p className={table.status}>{tc("error", { message: error })}</p>}
      {!rows && !error && <TableSkeleton label={tc("loading")} rows={10} columns={6} />}
      {rows && (
        <div className={table.scroll}>
          <table className={table.table}>
            <thead>
              <tr>
                <th>{tl("date")}</th>
                <th className={table.num}>{tl("magnitude")}</th>
                <th className={table.gap}>{tl("place")}</th>
                <th className={table.num}>{t("deaths")}</th>
                <th className={`${table.num} ${table.gap}`}>{t("damage")}</th>
                <th className={table.gap}>{t("tsunami")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.usgs_id}>
                  <td className={table.nowrap}>{formatDate(r.day, locale)}</td>
                  <td className={`${table.num} ${table.strong}`}>{formatNumber(r.mag, locale, 1)}</td>
                  <td className={table.gap}>
                    <a
                      href={`https://earthquake.usgs.gov/earthquakes/eventpage/${r.usgs_id}`}
                      className={table.link}
                      title={t("details")}
                    >
                      {placeName(r.place, locale, tp)}
                    </a>
                  </td>
                  <td className={`${table.num} ${table.strong}`}>
                    {r.deaths === null ? <span className={table.muted}>{t("none")}</span> : formatNumber(r.deaths, locale)}
                  </td>
                  <td className={`${table.num} ${table.gap}`}>{money(r.damage_musd)}</td>
                  <td className={table.gap}>{r.tsunami === null ? t("none") : r.tsunami ? t("yes") : t("no")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
