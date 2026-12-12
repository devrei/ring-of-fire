"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  calendarCells,
  calendarHeatmapQuery,
  calendarYears,
  type CalendarHeatmapRow,
} from "@/lib/calendarHeatmap";
import type { Filter } from "@/lib/filter";
import { formatNumber } from "@/lib/names";
import { useQuery } from "@/lib/useQuery";

import styles from "./CalendarHeatmap.module.css";
import { Panel } from "./ui/Panel";
import { CalendarSkeleton } from "./ui/Skeleton";
import table from "./ui/table.module.css";

export function CalendarHeatmap(props: {
  filter: Filter;
  onSelectDay: (day: string) => void;
  onClearDates: () => void;
}) {
  const t = useTranslations("calendar");
  const locale = useLocale();
  const years = useMemo(() => calendarYears(), []);
  const [year, setYear] = useState(years[0]);
  const result = useQuery<CalendarHeatmapRow>(calendarHeatmapQuery(props.filter, year));
  const rows = useMemo(() => result.status === "done" ? result.rows : [], [result]);
  const cells = useMemo(() => calendarCells(year, rows), [rows, year]);
  const month = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }),
    [locale],
  );
  const date = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }),
    [locale],
  );
  const weekday = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }),
    [locale],
  );
  const monthStarts = cells.filter((cell) => cell.date.getUTCDate() === 1);
  const monthly = Array.from({ length: 12 }, (_, index) => {
    const active = rows.filter((row) => Number(row.day.slice(5, 7)) === index + 1);
    return {
      label: month.format(new Date(Date.UTC(year, index, 1))),
      events: active.reduce((sum, row) => sum + row.events, 0),
      days: active.length,
    };
  });

  return (
    <Panel level={2} title={t("title")} note={t("note")}>
      <div className={styles.toolbar}>
        <div className={styles.yearControls}>
          <label>
            <span>{t("year")}</span>
            <select value={year} onChange={(event) => setYear(Number(event.target.value))}>
              {years.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          {(props.filter.from || props.filter.to) && (
            <button type="button" className={styles.back} onClick={props.onClearDates}>
              <span aria-hidden="true">←</span> {t("backToYear")}
            </button>
          )}
        </div>
        <div className={styles.legend} aria-label={t("legend")}>
          <span>{t("less")}</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} className={styles[`level${level}`]} aria-hidden="true" />
          ))}
          <span>{t("more")}</span>
        </div>
      </div>

      {result.status === "loading" && <CalendarSkeleton label={t("loading")} />}
      {result.status === "error" && <p className={styles.message}>{t("error", { message: result.message })}</p>}
      {result.status === "done" && (
        <>
          <div className={styles.scroller}>
            <div className={styles.calendar} dir="ltr">
              <div className={styles.months} aria-hidden="true">
                {monthStarts.map((cell) => (
                  <span key={cell.day} style={{ gridColumn: cell.week + 1 }}>
                    {month.format(cell.date)}
                  </span>
                ))}
              </div>
              <div className={styles.weekdays} aria-hidden="true">
                {Array.from({ length: 7 }, (_, index) => (
                  <span key={index}>{weekday.format(new Date(Date.UTC(2023, 0, index + 1)))}</span>
                ))}
              </div>
              <div className={styles.days}>
                {cells.map((cell) => {
                  const label = cell.events
                    ? t("dayLabel", {
                        date: date.format(cell.date),
                        count: cell.events,
                        magnitude: formatNumber(cell.strongest, locale, 1),
                        depth: formatNumber(cell.median_depth, locale, 1),
                      })
                    : t("noEvents", { date: date.format(cell.date) });
                  const position = { gridColumn: cell.week + 1, gridRow: cell.weekday + 1 };
                  return cell.events ? (
                    <button
                      key={cell.day}
                      type="button"
                      className={`${styles.cell} ${styles[`level${cell.level}`]} ${props.filter.from === cell.day && props.filter.to === cell.day ? styles.selected : ""}`}
                      style={position}
                      aria-label={label}
                      title={label}
                      onClick={() => props.onSelectDay(cell.day)}
                    />
                  ) : (
                    <span key={cell.day} className={`${styles.cell} ${styles.level0}`} style={position} aria-hidden="true" />
                  );
                })}
              </div>
            </div>
          </div>

          <details className={styles.details}>
            <summary>{t("table")}</summary>
            <div className={styles.tableBox}>
              <table className={table.table}>
                <thead><tr><th>{t("month")}</th><th className={table.num}>{t("events")}</th><th className={table.num}>{t("activeDays")}</th></tr></thead>
                <tbody>
                  {monthly.map((row) => (
                    <tr key={row.label}><td>{row.label}</td><td className={table.num}>{formatNumber(row.events, locale)}</td><td className={table.num}>{formatNumber(row.days, locale)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </Panel>
  );
}
