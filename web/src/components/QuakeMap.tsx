"use client";

// The globe: Natural Earth land and borders, the PB2002 plate boundaries, and
// every earthquake of magnitude 5+ as a dot (size = magnitude, colour = depth).
// Clicking a dot selects its region, which the charts below then drill into.

import "maplibre-gl/dist/maplibre-gl.css";

import * as maplibregl from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CATALOGUE_MIN_MAG, type Filter, isWorld, WORLD } from "@/lib/filter";
import { formatDate, formatNumber, placeName } from "@/lib/names";
import { query } from "@/lib/quakes";
import { regionMatches, regionMembers, UNITED_STATES_REGION } from "@/lib/regions";
import { sqlText } from "@/lib/sql";

import styles from "./QuakeMap.module.css";

type QuakeRow = { lon: number; lat: number; mag: number; depth: number; region: string; place: string; day: string };

const MIN_MAG = 5;
// Opening view: the Pacific, so the Ring of Fire fills the globe.
const WORLD_CAMERA = { center: [165, 5] as [number, number], zoom: 1.75 };
// The U.S. spans Alaska to the east coast, so it gets a fixed view instead of a centre of its quakes.
const US_CAMERA = { center: [-130, 45] as [number, number], zoom: 2 };
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const geo = (name: string) => new URL(`${base}/geo/${name}`, window.location.href).href;
const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Whether the browser can draw the map. MapLibre needs WebGL and throws
 * without it (switched off, blocked by policy, or an old graphics driver),
 * which would take the whole page down with it.
 */
function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * A MapLibre expression that is true for quakes inside the filter: the map's
 * copy of filterWhere in lib/filter.ts. Change the two together.
 */
function inside(f: Filter): maplibregl.ExpressionSpecification {
  const all: maplibregl.ExpressionSpecification[] = [];
  if (f.region) {
    const members = regionMembers(f.region);
    all.push(
      members
        ? ["match", ["get", "region"], [...members], true, false]
        : ["==", ["get", "region"], f.region],
    );
  }
  if (f.minMagnitude > CATALOGUE_MIN_MAG) all.push([">=", ["get", "mag"], f.minMagnitude]);
  if (f.from) all.push([">=", ["get", "day"], f.from]);
  if (f.to) all.push(["<=", ["get", "day"], f.to]);
  return ["all", ...all];
}

function paintFor(f: Filter) {
  return {
    color: ["step", ["get", "depth"], cssVar("--depth-1"), 70, cssVar("--depth-2"), 300, cssVar("--depth-3")] as maplibregl.ExpressionSpecification,
    // Outside the filter, quakes fade but stay visible for context.
    opacity: isWorld(f) ? 0.8 : (["case", inside(f), 0.95, 0.12] as maplibregl.ExpressionSpecification),
  };
}

/** Centre of a region's quakes, averaging longitude on a circle so Fiji and Tonga (either side of 180°) work. */
function centreOf(rows: QuakeRow[]): [number, number] {
  let x = 0, y = 0, lat = 0;
  for (const r of rows) {
    x += Math.cos((r.lon * Math.PI) / 180);
    y += Math.sin((r.lon * Math.PI) / 180);
    lat += r.lat;
  }
  return [(Math.atan2(y, x) * 180) / Math.PI, lat / rows.length];
}

function focusedCamera(rows: QuakeRow[]): { center: [number, number]; zoom: number } {
  const center = centreOf(rows);
  let longitudeRadius = 0;
  let minLat = 90;
  let maxLat = -90;
  for (const row of rows) {
    const delta = Math.abs(((row.lon - center[0] + 540) % 360) - 180);
    longitudeRadius = Math.max(longitudeRadius, delta);
    minLat = Math.min(minLat, row.lat);
    maxLat = Math.max(maxLat, row.lat);
  }
  const span = Math.max(longitudeRadius * 2, maxLat - minLat, 2);
  return { center, zoom: Math.max(1.8, Math.min(6, Math.log2(280 / span))) };
}

export function QuakeMap(props: {
  filter: Filter;
  onSelect?: (region: string) => void;
  focus?: { regions: readonly string[]; ariaLabel: string };
}) {
  const { filter, onSelect, focus } = props;
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const rows = useRef<QuakeRow[]>([]);
  const selectedRegion = useRef(filter.region);
  const t = useTranslations("map");
  const tp = useTranslations("place");
  const locale = useLocale();
  // The map only renders in the browser (it is loaded with ssr: false), so this can check right away.
  const [canDraw] = useState(webglAvailable);
  const select = useRef(onSelect);
  // The map's event handlers are set up once; they read the latest text through this ref.
  const text = useRef({ t, tp, locale });
  useEffect(() => {
    select.current = onSelect;
    text.current = { t, tp, locale };
    selectedRegion.current = filter.region;
  }, [filter.region, onSelect, t, tp, locale]);

  useEffect(() => {
    if (!canDraw) return;
    const m = new maplibregl.Map({
      container: box.current!,
      ...WORLD_CAMERA,
      attributionControl: { compact: true, customAttribution: "Natural Earth · Plates: Bird 2003 · USGS" },
      style: {
        version: 8,
        projection: { type: "globe" },
        sources: {
          land: { type: "geojson", data: geo("land.json") },
          borders: { type: "geojson", data: geo("borders.json") },
          plates: { type: "geojson", data: geo("plates.json") },
          quakes: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
        },
        layers: [
          { id: "ocean", type: "background", paint: { "background-color": cssVar("--map-ocean") } },
          { id: "land", type: "fill", source: "land", paint: { "fill-color": cssVar("--map-land") } },
          { id: "borders", type: "line", source: "borders", paint: { "line-color": cssVar("--map-border"), "line-width": 0.6 } },
          {
            id: "plates",
            type: "line",
            source: "plates",
            paint: { "line-color": cssVar("--map-plate"), "line-width": 1.2, "line-dasharray": [3, 2] },
          },
          {
            id: "quakes",
            type: "circle",
            source: "quakes",
            layout: { "circle-sort-key": ["get", "mag"] },
            paint: {
              "circle-radius": [
                "interpolate", ["linear"], ["zoom"],
                1, ["interpolate", ["linear"], ["get", "mag"], 5, 1.2, 7, 4, 9, 10],
                6, ["interpolate", ["linear"], ["get", "mag"], 5, 4, 7, 12, 9, 30],
              ],
              "circle-color": paintFor(WORLD).color,
              "circle-opacity": 0.8,
              "circle-stroke-color": cssVar("--map-ocean"),
              "circle-stroke-width": 0.5,
            },
          },
        ],
      },
    });
    map.current = m;
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    // Hover: a small card with the quake's details, built with textContent
    // (place names come from the data and are never inserted as HTML).
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 8 });
    m.on("mousemove", "quakes", (e) => {
      const f = e.features?.[0];
      if (!f) return;
      const p = f.properties as QuakeRow;
      const { t, tp, locale } = text.current;
      const card = document.createElement("div");
      card.dir = document.documentElement.dir;
      const title = document.createElement("strong");
      title.textContent = t("magnitude", { mag: formatNumber(p.mag, locale, 1) });
      const line = document.createElement("div");
      line.textContent = t("details", {
        place: placeName(p.place, locale, tp),
        depth: formatNumber(Math.round(p.depth), locale),
        date: formatDate(p.day, locale),
      });
      card.append(title, line);
      m.getCanvas().style.cursor = "pointer";
      popup.setLngLat(e.lngLat).setDOMContent(card).addTo(m);
    });
    m.on("mouseleave", "quakes", () => {
      m.getCanvas().style.cursor = "";
      popup.remove();
    });
    m.on("click", "quakes", (e) => {
      const r = e.features?.[0]?.properties?.region;
      if (typeof r === "string") select.current?.(r);
    });

    m.on("load", async () => {
      const focusedWhere = focus
        ? ` AND region IN (${focus.regions.map(sqlText).join(", ")})`
        : "";
      rows.current = await query<QuakeRow>(`
        SELECT lon, lat, mag, depth_km AS depth, region, place, strftime(time, '%Y-%m-%d') AS day
        FROM quakes WHERE mag >= ${focus ? CATALOGUE_MIN_MAG : MIN_MAG}${focusedWhere} ORDER BY mag
      `);
      (m.getSource("quakes") as maplibregl.GeoJSONSource).setData({
        type: "FeatureCollection",
        features: rows.current.map(({ lon, lat, ...properties }) => ({
          type: "Feature",
          properties,
          geometry: { type: "Point", coordinates: [lon, lat] },
        })),
      });
      if (focus && rows.current.length) {
        m.jumpTo(focusedCamera(rows.current));
        m.setPaintProperty("quakes", "circle-opacity", 0.9);
      } else if (selectedRegion.current === UNITED_STATES_REGION) {
        m.flyTo({ ...US_CAMERA, duration: 0 });
      }
    });

    // Follow the device's light/dark switch while the page is open.
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const recolour = () => {
      m.setPaintProperty("ocean", "background-color", cssVar("--map-ocean"));
      m.setPaintProperty("land", "fill-color", cssVar("--map-land"));
      m.setPaintProperty("borders", "line-color", cssVar("--map-border"));
      m.setPaintProperty("plates", "line-color", cssVar("--map-plate"));
      m.setPaintProperty("quakes", "circle-stroke-color", cssVar("--map-ocean"));
      m.setPaintProperty("quakes", "circle-color", paintFor(WORLD).color);
    };
    scheme.addEventListener("change", recolour);
    window.addEventListener("themechange", recolour);
    return () => {
      scheme.removeEventListener("change", recolour);
      window.removeEventListener("themechange", recolour);
      m.remove();
    };
  }, [canDraw, focus]);

  // Drill-down: fade quakes outside the filter; fly to the region, if one is chosen.
  const region = filter.region;
  useEffect(() => {
    if (focus) return;
    const m = map.current;
    if (!m) return;
    const apply = () => m.setPaintProperty("quakes", "circle-opacity", paintFor(filter).opacity);
    if (m.isStyleLoaded()) apply();
    else m.once("idle", apply);
  }, [filter, focus]);
  useEffect(() => {
    if (focus) return;
    const m = map.current;
    if (!m) return;
    const fly = () => {
      const inRegion = region
        ? rows.current.filter((row) => regionMatches(region, row.region))
        : [];
      if (region === UNITED_STATES_REGION) m.flyTo({ ...US_CAMERA, duration: 1200 });
      else if (inRegion.length) m.flyTo({ center: centreOf(inRegion), zoom: 3.2, duration: 1200 });
      else if (!region) m.flyTo({ ...WORLD_CAMERA, duration: 1200 });
    };
    if (m.isStyleLoaded() && rows.current.length) fly();
    else m.once("idle", fly);
  }, [focus, region]);

  if (!canDraw) return <p className={styles.unavailable}>{t("unavailable")}</p>;
  return <div ref={box} className={styles.map} role="img" aria-label={focus?.ariaLabel ?? t("aria")} />;
}
