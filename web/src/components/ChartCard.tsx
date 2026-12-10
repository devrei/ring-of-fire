"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { formatNumber } from "@/lib/names";

import styles from "./ChartCard.module.css";
import { Panel } from "./ui/Panel";
import table from "./ui/table.module.css";

/**
 * The frame every chart sits in: a title that names what is plotted, a
 * one-line note, the chart, and the same numbers as a table for screen
 * readers and for anyone who wants exact values.
 */
export function ChartCard(props: {
  title: string;
  note: ReactNode;
  status: "loading" | "error" | "done";
  error?: string;
  table: { headers: string[]; rows: (string | number)[][] };
  children: ReactNode;
}) {
  const { title, note, status, error, table: tableData, children } = props;
  const t = useTranslations("chart");
  const locale = useLocale();
  return (
    <Panel title={title} note={note}>
      {/* Charts keep left-to-right time and axes in every language, Arabic included. */}
      <div className={styles.plot} dir="ltr" aria-hidden={status === "done" ? undefined : true}>
        {status === "loading" && <div className={styles.message}>{t("loading")}</div>}
        {status === "error" && <div className={styles.message}>{t("error", { message: error ?? "" })}</div>}
        {status === "done" && children}
      </div>
      {status === "done" && (
        <details className={styles.details}>
          <summary className={styles.summary}>{t("table")}</summary>
          <div className={styles.tableBox}>
            <table className={table.table}>
              <thead>
                <tr>
                  {tableData.headers.map((h, i) => (
                    <th key={h} className={i > 0 ? table.num : undefined}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.rows.map((r) => (
                  <tr key={String(r[0])}>
                    {r.map((c, i) => (
                      <td key={i} className={typeof c === "number" ? table.num : undefined}>
                        {typeof c === "number" ? formatNumber(c, locale) : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </Panel>
  );
}
