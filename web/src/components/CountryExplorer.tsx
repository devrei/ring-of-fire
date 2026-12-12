"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { COUNTRIES, type Country, countryFlag, countryName, countrySummaryQuery } from "@/lib/countries";
import { WORLD } from "@/lib/filter";
import { formatDateTime, formatNumber } from "@/lib/names";
import { useQuery } from "@/lib/useQuery";

import { DataWorkbench } from "./DataWorkbench";
import styles from "./CountryExplorer.module.css";
import { Panel } from "./ui/Panel";
import { MapSkeleton, StatsSkeleton } from "./ui/Skeleton";

const QuakeMap = dynamic(() => import("./QuakeMap").then((module) => module.QuakeMap), {
  ssr: false,
  loading: () => <CountryMapLoading />,
});

function CountryMapLoading() {
  const t = useTranslations("map");
  return <MapSkeleton label={t("loading")} />;
}

type Summary = { events: number; strongest: number; median_depth: number; latest: string };

export function CountryExplorer({ country }: { country: Country }) {
  const t = useTranslations("country");
  const locale = useLocale();
  const router = useRouter();
  const name = countryName(country.code, locale);
  const mapFocus = useMemo(
    () => ({ regions: country.regions, ariaLabel: t("mapAria", { country: name }) }),
    [country.regions, name, t],
  );
  const summary = useQuery<Summary>(countrySummaryQuery(country));
  const countries = [...COUNTRIES].sort((a, b) => countryName(a.code, locale).localeCompare(countryName(b.code, locale), locale));

  return (
    <div className={styles.stack}>
      <Panel
        level={2}
        title={
          <span className={styles.mapTitle}>
            <span className={styles.flag} aria-hidden="true">{countryFlag(country.code)}</span>
            {t("mapTitle", { country: name })}
          </span>
        }
        note={t("mapNote")}
      >
        <div className={styles.toolbar}>
          <label>
            <span>{t("choose")}</span>
            <select
              value={country.code}
              onChange={(event) => router.push(`/${locale}/countries/${event.target.value}/`)}
            >
              {countries.map((item) => (
                <option key={item.code} value={item.code}>
                  {countryFlag(item.code)} {countryName(item.code, locale)} · {item.code}
                </option>
              ))}
            </select>
          </label>
        </div>

        {summary.status === "loading" && <StatsSkeleton label={t("loading")} />}
        {summary.status === "error" && <p className={styles.loading}>{t("error", { message: summary.message })}</p>}
        {summary.status === "done" && summary.rows[0] && (
          <dl className={styles.stats}>
            <div><dt>{t("events")}</dt><dd>{formatNumber(summary.rows[0].events, locale)}</dd></div>
            <div><dt>{t("strongest")}</dt><dd>{formatNumber(summary.rows[0].strongest, locale, 1)}</dd></div>
            <div><dt>{t("medianDepth")}</dt><dd>{t("km", { n: formatNumber(summary.rows[0].median_depth, locale, 1) })}</dd></div>
            <div><dt>{t("latest")}</dt><dd>{formatDateTime(summary.rows[0].latest, locale)}</dd></div>
          </dl>
        )}

        <div className={styles.map}>
          <QuakeMap
            filter={WORLD}
            focus={mapFocus}
          />
        </div>
      </Panel>

      <DataWorkbench country={country} />
    </div>
  );
}
