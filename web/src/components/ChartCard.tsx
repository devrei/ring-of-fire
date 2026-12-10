"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { formatNumber } from "@/lib/names";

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
  const { title, note, status, error, table, children } = props;
  const t = useTranslations("chart");
  const locale = useLocale();
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface-1)] p-5 flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-sm text-[var(--text-secondary)]">{note}</p>
      </div>
      {/* Charts keep left-to-right time and axes in every language, Arabic included. */}
      <div className="h-80" dir="ltr" aria-hidden={status === "done" ? undefined : true}>
        {status === "loading" && (
          <div className="h-full grid place-items-center text-sm text-[var(--text-secondary)]">{t("loading")}</div>
        )}
        {status === "error" && (
          <div className="h-full grid place-items-center text-sm text-[var(--text-primary)]">
            {t("error", { message: error ?? "" })}
          </div>
        )}
        {status === "done" && children}
      </div>
      {status === "done" && (
        <details className="text-sm text-[var(--text-secondary)]">
          <summary className="cursor-pointer select-none py-2">{t("table")}</summary>
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-[var(--text-primary)]">
              <thead>
                <tr>
                  {table.headers.map((h, i) => (
                    <th key={h} className={`font-semibold py-1 ${i > 0 ? "text-end" : "text-start"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r) => (
                  <tr key={String(r[0])} className="border-t border-[var(--line)]">
                    {r.map((c, i) => (
                      <td key={i} className={`py-1 ${typeof c === "number" ? "text-end tabular-nums" : ""}`}>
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
    </section>
  );
}
