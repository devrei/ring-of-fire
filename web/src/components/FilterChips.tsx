"use client";

import { useLocale, useTranslations } from "next-intl";

import { CATALOGUE_MIN_MAG, type Filter, isWorld, WORLD } from "@/lib/filter";
import { formatDate, formatNumber, regionName } from "@/lib/names";

import styles from "./FilterChips.module.css";

/** What the page is showing, as chips: each one can be removed on its own. */
export function FilterChips({ filter, onChange }: { filter: Filter; onChange: (f: Filter) => void }) {
  const t = useTranslations("filters");
  const locale = useLocale();
  if (isWorld(filter)) return null;
  const chips: { label: string; next: Filter }[] = [];
  if (filter.region) chips.push({ label: regionName(filter.region, locale), next: { ...filter, region: null } });
  if (filter.minMagnitude > CATALOGUE_MIN_MAG)
    chips.push({ label: t("mag", { mag: formatNumber(filter.minMagnitude, locale, 1) }), next: { ...filter, minMagnitude: CATALOGUE_MIN_MAG } });
  if (filter.from) chips.push({ label: t("from", { date: formatDate(filter.from, locale) }), next: { ...filter, from: null } });
  if (filter.to) chips.push({ label: t("to", { date: formatDate(filter.to, locale) }), next: { ...filter, to: null } });
  return (
    <div className={styles.row}>
      <span className={styles.lead}>{t("showing")}</span>
      {chips.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={() => onChange(c.next)}
          aria-label={t("remove", { what: c.label })}
          className={styles.chip}
        >
          {c.label}
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
          </svg>
        </button>
      ))}
      <button type="button" onClick={() => onChange(WORLD)} className={styles.reset}>
        {t("reset")}
      </button>
    </div>
  );
}
