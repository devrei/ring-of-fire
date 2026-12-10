"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { DEFAULT_FILTER, type Filter } from "@/lib/filter";
import { regionName } from "@/lib/names";
import { agentRegions, REGION_COUNTS_SQL, type RegionCount } from "@/lib/regions";
import { useQuery } from "@/lib/useQuery";

import { DataWorkbench } from "./DataWorkbench";
import { CalendarHeatmap } from "./CalendarHeatmap";
import { FilterChips } from "./FilterChips";
import { QuakesPerYear } from "./QuakesPerYear";
import { RegionPicker } from "./RegionPicker";
import styles from "./ChartsExplorer.module.css";
import { TopRegions } from "./TopRegions";
import { Panel } from "./ui/Panel";

const AskBox = dynamic(() => import("./AskBox").then((module) => module.AskBox), { ssr: false });

export function ChartsExplorer() {
  const t = useTranslations("chartsPage");
  const tm = useTranslations("map");
  const locale = useLocale();
  const [filter, setFilter] = useState<Filter>(DEFAULT_FILTER);
  const setRegion = (region: string | null) => setFilter((current) => ({ ...current, region }));
  const selectDay = (day: string) => setFilter((current) => ({ ...current, from: day, to: day }));
  const clearDates = () => setFilter((current) => ({ ...current, from: null, to: null }));
  const regions = useQuery<RegionCount>(REGION_COUNTS_SQL);
  const rows = regions.status === "done" ? regions.rows : [];

  return (
    <div className={styles.stack}>
      {regions.status === "done" && <AskBox regions={agentRegions(rows)} onShow={setFilter} />}

      <Panel level={2} title={t("filtersTitle")} note={t("filtersNote")}>
        <div className={styles.filterBar}>
          <RegionPicker id="chart-region" region={filter.region} regions={rows} onChange={setRegion} />
          <FilterChips filter={filter} onChange={setFilter} />
        </div>
      </Panel>

      <section aria-labelledby="chart-selection" className={styles.stack}>
        <h2 id="chart-selection" className={styles.selectionTitle} aria-live="polite">
          {filter.region ? regionName(filter.region, locale) : tm("world")}
        </h2>
        <CalendarHeatmap filter={filter} onSelectDay={selectDay} onClearDates={clearDates} />
        <div className={styles.grid}>
          <QuakesPerYear filter={filter} />
          <TopRegions filter={filter} onSelect={setRegion} />
        </div>
      </section>

      <DataWorkbench filter={filter} />
    </div>
  );
}
