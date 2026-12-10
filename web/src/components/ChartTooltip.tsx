"use client";

import { useTranslations } from "next-intl";

/** Tooltip body shared by the charts: the label, then the count in text ink. */
export function ChartTooltip(props: { active?: boolean; label?: string | number; payload?: readonly { value?: unknown }[] }) {
  const t = useTranslations("chart");
  const { active, label, payload } = props;
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--line)] bg-[var(--surface-1)] px-3 py-2 text-sm shadow-sm">
      <div className="font-semibold text-[var(--text-primary)]">{label}</div>
      <div className="text-[var(--text-secondary)]">{t("count", { n: Number(payload[0].value ?? 0) })}</div>
    </div>
  );
}
