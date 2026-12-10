"use client";

// The page's one piece of shared state: the filter (region, magnitude, dates).
// The map leads; the charts drill into it. The region picker, the chips and
// the AI agent all change the same filter.

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { type Filter, isWorld, WORLD } from "@/lib/filter";
import { regionName } from "@/lib/names";
import { useQuery } from "@/lib/useQuery";

import { FilterChips } from "./FilterChips";
import { ImpactTable } from "./ImpactTable";
import { LargestQuakes } from "./LargestQuakes";
import { DEPTH_BANDS } from "./mapBands";
import { QuakesPerYear } from "./QuakesPerYear";
import { TopRegions } from "./TopRegions";
import styles from "./Explorer.module.css";
import ui from "./ui/controls.module.css";
import { Panel, panelStyles } from "./ui/Panel";

// MapLibre needs the browser (WebGL), so the map is never rendered at build time.
const QuakeMap = dynamic(() => import("./QuakeMap").then((m) => m.QuakeMap), {
  ssr: false,
  loading: () => <MapLoading />,
});
// The question box reads saved settings from this browser, so it also renders in the browser only.
const AskBox = dynamic(() => import("./AskBox").then((m) => m.AskBox), { ssr: false });

function MapLoading() {
  const t = useTranslations("map");
  return <div className={styles.mapLoading}>{t("loading")}</div>;
}

export function Explorer() {
  const t = useTranslations("map");
  const locale = useLocale();
  const [filter, setFilter] = useState<Filter>(WORLD);
  const setRegion = (region: string | null) => setFilter((f) => ({ ...f, region }));
  const regions = useQuery<{ region: string; n: number }>(
    "SELECT region, count(*) AS n FROM quakes GROUP BY 1 HAVING count(*) >= 20 ORDER BY 2 DESC",
  );
  const regionList = regions.status === "done" ? regions.rows.map((r) => r.region) : [];

  return (
    <div className="flex flex-col gap-6">
      {regions.status === "done" && <AskBox regions={regionList} onShow={setFilter} />}

      <Panel flush>
        <div className={styles.mapBar}>
          <div>
            <h2 className={panelStyles.title}>{t("title")}</h2>
            <p className={panelStyles.note}>{t("hint")}</p>
          </div>
          <div className={ui.field}>
            <label htmlFor="region" className={ui.label}>
              {t("region")}
            </label>
            <select
              id="region"
              value={filter.region ?? ""}
              onChange={(e) => setRegion(e.target.value || null)}
              className={ui.control}
            >
              <option value="">{t("world")}</option>
              {regions.status === "done" &&
                regions.rows
                  .filter((r) => r.n >= 200)
                  .map((r) => (
                    <option key={r.region} value={r.region}>
                      {regionName(r.region, locale)}
                    </option>
                  ))}
            </select>
          </div>
        </div>
        <div className={styles.map}>
          <QuakeMap filter={filter} onSelect={setRegion} />
        </div>
        <ul className={styles.legend} aria-label={t("legend")}>
          {DEPTH_BANDS.map((b) => (
            <li key={b.key} className={styles.legendItem}>
              <span className={styles.swatch} style={{ background: `var(${b.color})` }} aria-hidden />
              {t(b.key)}
            </li>
          ))}
          <li>{t("larger")}</li>
        </ul>
      </Panel>

      <div className={styles.selection}>
        <h2 className={styles.selectionTitle} aria-live="polite">
          {filter.region ? regionName(filter.region, locale) : t("world")}
        </h2>
        <FilterChips filter={filter} onChange={setFilter} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <QuakesPerYear filter={filter} />
        <TopRegions filter={filter} onSelect={setRegion} />
      </div>
      {/* The impact table covers the world's 10 strongest, so it shows on the unfiltered view. */}
      {isWorld(filter) ? <ImpactTable /> : <LargestQuakes filter={filter} />}
    </div>
  );
}
