"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import type { ExplorerView } from "@/lib/explorerView";
import type { Filter } from "@/lib/filter";
import type { RegionCount } from "@/lib/regions";

import { EarthquakeFeed } from "./EarthquakeFeed";
import styles from "./ExplorerViewPanel.module.css";
import { DEPTH_BANDS } from "./mapBands";
import { RegionPicker } from "./RegionPicker";
import { Panel, panelStyles } from "./ui/Panel";
import { MapSkeleton } from "./ui/Skeleton";

// MapLibre requires WebGL, so only the Map branch crosses this browser-only boundary.
const QuakeMap = dynamic(() => import("./QuakeMap").then((module) => module.QuakeMap), {
  ssr: false,
  loading: () => <MapLoading />,
});

function MapLoading() {
  const t = useTranslations("map");
  return <MapSkeleton label={t("loading")} />;
}

export function ExplorerViewPanel(props: {
  filter: Filter;
  view: ExplorerView;
  regions: RegionCount[];
  onViewChange: (view: ExplorerView) => void;
  onSelectRegion: (region: string | null) => void;
}) {
  const { filter, view, regions, onViewChange, onSelectRegion } = props;
  const t = useTranslations("map");
  const tv = useTranslations("view");
  const tf = useTranslations("feed");

  return (
    <Panel flush>
      <div className={styles.bar}>
        <div>
          <h2 className={panelStyles.title}>{view === "map" ? t("title") : tf("title")}</h2>
          <p className={panelStyles.note}>{view === "map" ? t("hint") : tf("hint")}</p>
        </div>
        <div className={styles.controls}>
          <div className={styles.viewSwitch} role="group" aria-label={tv("label")}>
            <button
              type="button"
              className={styles.mapCta}
              aria-pressed={view === "map"}
              onClick={() => onViewChange("map")}
            >
              {tv("map")}
              <MapIcon />
            </button>
            <button type="button" aria-pressed={view === "feed"} onClick={() => onViewChange("feed")}>
              {tv("feed")}
            </button>
          </div>
          <RegionPicker id="region" region={filter.region} regions={regions} onChange={onSelectRegion} />
        </div>
      </div>

      {view === "map" ? (
        <MapView filter={filter} onSelectRegion={onSelectRegion} />
      ) : (
        <EarthquakeFeed key={JSON.stringify(filter)} filter={filter} onSelectRegion={onSelectRegion} />
      )}
    </Panel>
  );
}

function MapView(props: { filter: Filter; onSelectRegion: (region: string) => void }) {
  const t = useTranslations("map");
  return (
    <>
      <div className={styles.map}>
        <QuakeMap filter={props.filter} onSelect={props.onSelectRegion} />
      </div>
      <ul className={styles.legend} aria-label={t("legend")}>
        {DEPTH_BANDS.map((band) => (
          <li key={band.key} className={styles.legendItem}>
            <span className={styles.swatch} style={{ background: `var(${band.color})` }} aria-hidden />
            {t(band.key)}
          </li>
        ))}
        <li>{t("larger")}</li>
      </ul>
    </>
  );
}

function MapIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
      <path
        d="M1.75 3.25 5.9 1.5l4.2 1.75 4.15-1.75v11.25l-4.15 1.75-4.2-1.75-4.15 1.75V3.25Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M5.9 1.5v11.25m4.2-9.5V14.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
