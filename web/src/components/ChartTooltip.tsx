"use client";

import { useTranslations } from "next-intl";

import styles from "./ChartTooltip.module.css";

/** Tooltip body shared by the charts: the label, then the count in text ink. */
export function ChartTooltip(props: { active?: boolean; label?: string | number; payload?: readonly { value?: unknown }[] }) {
  const t = useTranslations("chart");
  const { active, label, payload } = props;
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{t("count", { n: Number(payload[0].value ?? 0) })}</div>
    </div>
  );
}
