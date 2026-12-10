"use client";

// Shared explorer state only. The view panel, feed and charts own their rendering.

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { DEFAULT_EXPLORER_VIEW, type ExplorerView } from "@/lib/explorerView";
import { DEFAULT_FILTER, type Filter, isWorld } from "@/lib/filter";
import { regionName } from "@/lib/names";
import { agentRegions, REGION_COUNTS_SQL, type RegionCount } from "@/lib/regions";
import { useQuery } from "@/lib/useQuery";

import { AgentDrawer } from "./AgentDrawer";
import { ExplorerViewPanel } from "./ExplorerViewPanel";
import { FilterChips } from "./FilterChips";
import { ImpactTable } from "./ImpactTable";
import { LargestQuakes } from "./LargestQuakes";
import styles from "./Explorer.module.css";
export function Explorer() {
  const t = useTranslations("map");
  const locale = useLocale();
  const [filter, setFilter] = useState<Filter>(DEFAULT_FILTER);
  const [view, setView] = useState<ExplorerView>(DEFAULT_EXPLORER_VIEW);
  const setRegion = (region: string | null) => setFilter((f) => ({ ...f, region }));
  const regions = useQuery<RegionCount>(REGION_COUNTS_SQL);
  const regionList = regions.status === "done" ? agentRegions(regions.rows) : [];

  return (
    <div className="flex flex-col gap-6">
      {regions.status === "done" && <AgentDrawer regions={regionList} onShow={setFilter} />}

      <ExplorerViewPanel
        filter={filter}
        view={view}
        regions={regions.status === "done" ? regions.rows : []}
        onViewChange={setView}
        onSelectRegion={setRegion}
      />

      <div className={styles.selection}>
        <h2 className={styles.selectionTitle} aria-live="polite">
          {filter.region ? regionName(filter.region, locale) : t("world")}
        </h2>
        <FilterChips filter={filter} onChange={setFilter} />
      </div>
      {/* The impact table covers the world's 10 strongest, so it shows on the unfiltered view. */}
      {isWorld(filter) ? <ImpactTable /> : <LargestQuakes filter={filter} />}
    </div>
  );
}
