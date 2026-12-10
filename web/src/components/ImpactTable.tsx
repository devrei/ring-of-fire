"use client";

// The 10 strongest earthquakes since 2000, joined to NOAA's records of what
// they cost in lives and money (made by ringfire/impact.py; see its notes on
// how the two agencies' records are matched).

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { formatDate, formatNumber, formatUsd, placeName } from "@/lib/names";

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
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-1)] p-5 flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-semibold">{t("title")}</h3>
        <p className="text-sm text-[var(--text-secondary)]">{t("note")}</p>
      </div>
      {error && <p className="text-sm">{tc("error", { message: error })}</p>}
      {!rows && !error && <p className="text-sm text-[var(--text-secondary)]">{tc("loading")}</p>}
      {rows && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[var(--text-secondary)]">
              <tr>
                <th className="text-start font-medium py-2">{tl("date")}</th>
                <th className="text-end font-medium py-2">{tl("magnitude")}</th>
                <th className="text-start font-medium py-2 ps-6">{tl("place")}</th>
                <th className="text-end font-medium py-2">{t("deaths")}</th>
                <th className="text-end font-medium py-2 ps-6">{t("damage")}</th>
                <th className="text-start font-medium py-2 ps-6">{t("tsunami")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.usgs_id} className="border-t border-[var(--line)]">
                  <td className="py-2 whitespace-nowrap">{formatDate(r.day, locale)}</td>
                  <td className="py-2 text-end font-semibold tabular-nums">{formatNumber(r.mag, locale, 1)}</td>
                  <td className="py-2 ps-6">
                    <a
                      href={`https://earthquake.usgs.gov/earthquakes/eventpage/${r.usgs_id}`}
                      className="underline decoration-[var(--line)] underline-offset-4 hover:decoration-current"
                      title={t("details")}
                    >
                      {placeName(r.place, locale, tp)}
                    </a>
                  </td>
                  <td className="py-2 text-end font-semibold tabular-nums whitespace-nowrap">
                    {r.deaths === null ? <span className="font-normal text-[var(--text-secondary)]">{t("none")}</span> : formatNumber(r.deaths, locale)}
                  </td>
                  <td className="py-2 ps-6 text-end tabular-nums whitespace-nowrap">{money(r.damage_musd)}</td>
                  <td className="py-2 ps-6">{r.tsunami === null ? t("none") : r.tsunami ? t("yes") : t("no")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
