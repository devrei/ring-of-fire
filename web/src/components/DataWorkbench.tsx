"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  countryExportQuery,
  earthquakeExportQuery,
  exportFilename,
  type ExportRow,
  rowsToCsv,
  rowsToJson,
  rowsToTsv,
} from "@/lib/export";
import type { Country } from "@/lib/countries";
import type { Filter } from "@/lib/filter";
import { formatDateTime, formatNumber, placeName, regionName } from "@/lib/names";
import { query } from "@/lib/quakes";
import { useQuery } from "@/lib/useQuery";

import styles from "./DataWorkbench.module.css";
import { Panel } from "./ui/Panel";
import table from "./ui/table.module.css";
import { TableSkeleton } from "./ui/Skeleton";

type PreviewRow = ExportRow & { total: number };
type Format = "table" | "json" | "csv";
const PREVIEW_LIMIT = 50;

const withoutTotal = (row: PreviewRow): ExportRow => ({
  id: row.id,
  occurred: row.occurred,
  magnitude: row.magnitude,
  depth_km: row.depth_km,
  region: row.region,
  place: row.place,
  latitude: row.latitude,
  longitude: row.longitude,
});

type Props = { filter: Filter; country?: never } | { country: Country; filter?: never };

export function DataWorkbench(props: Props) {
  const t = useTranslations("export");
  const tp = useTranslations("place");
  const locale = useLocale();
  const [format, setFormat] = useState<Format>("table");
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState<"json" | "csv" | null>(null);
  const exportScope = props.country ? props.country.code : props.filter.region;
  const result = useQuery<PreviewRow>(
    props.country ? countryExportQuery(props.country, PREVIEW_LIMIT) : earthquakeExportQuery(props.filter, PREVIEW_LIMIT),
  );
  const rows = useMemo(
    () => (result.status === "done" ? result.rows.map(withoutTotal) : []),
    [result],
  );
  const total = result.status === "done" ? (result.rows[0]?.total ?? 0) : 0;

  const previewText = format === "json" ? rowsToJson(rows) : rowsToCsv(rows);

  async function copyPreview() {
    const text = format === "json" ? rowsToJson(rows) : format === "csv" ? rowsToCsv(rows) : rowsToTsv(rows);
    try {
      await navigator.clipboard.writeText(text);
      setNotice(t("copied", { format: t(format) }));
    } catch {
      setNotice(t("copyFailed"));
    }
  }

  async function download(kind: "json" | "csv") {
    setDownloading(kind);
    setNotice("");
    try {
      const exportRows = await query<ExportRow>(
        props.country ? countryExportQuery(props.country) : earthquakeExportQuery(props.filter),
      );
      const content = kind === "json" ? rowsToJson(exportRows) : rowsToCsv(exportRows);
      const blob = new Blob([content], { type: kind === "json" ? "application/json" : "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = exportFilename(
        exportScope,
        kind,
        new Date().toISOString().slice(0, 10),
      );
      link.click();
      URL.revokeObjectURL(url);
      setNotice(t("downloaded", { n: exportRows.length, format: t(kind) }));
    } catch (error) {
      setNotice(t("downloadFailed", { message: error instanceof Error ? error.message : String(error) }));
    } finally {
      setDownloading(null);
    }
  }

  return (
    <Panel level={2} title={t("title")} note={t("note")}>
      {result.status === "loading" && <TableSkeleton label={t("loading")} columns={6} />}
      {result.status === "error" && <p className={table.status}>{t("error", { message: result.message })}</p>}
      {result.status === "done" && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.formats} role="group" aria-label={t("formatLabel")}>
              {(["table", "json", "csv"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={format === value} onClick={() => setFormat(value)}>
                  {t(value)}
                </button>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={() => void copyPreview()}>{t("copy")}</button>
              <button type="button" disabled={downloading !== null} onClick={() => void download("json")}>
                {downloading === "json" ? t("preparing") : t("downloadJson")}
              </button>
              <button type="button" disabled={downloading !== null} onClick={() => void download("csv")}>
                {downloading === "csv" ? t("preparing") : t("downloadCsv")}
              </button>
            </div>
          </div>

          <p className={styles.summary}>{t("summary", { shown: rows.length, total })}</p>
          <p className={styles.notice} aria-live="polite">{notice}</p>

          {format === "table" ? (
            <div className={table.scroll}>
              <table className={table.table}>
                <thead>
                  <tr>
                    <th>{t("time")}</th>
                    <th className={table.num}>{t("magnitude")}</th>
                    <th className={table.num}>{t("depth")}</th>
                    <th className={table.gap}>{t("place")}</th>
                    <th className={table.gap}>{t("region")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={table.nowrap}>{formatDateTime(row.occurred, locale)}</td>
                      <td className={`${table.num} ${table.strong}`}>{formatNumber(row.magnitude, locale, 1)}</td>
                      <td className={table.num}>{t("km", { n: formatNumber(row.depth_km, locale, 1) })}</td>
                      <td className={table.gap}>{placeName(row.place, locale, tp)}</td>
                      <td className={table.gap}>{regionName(row.region, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <pre className={styles.code} dir="ltr" tabIndex={0}>{previewText}</pre>
          )}
        </>
      )}
    </Panel>
  );
}
