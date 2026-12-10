"use client";

import { useLocale, useTranslations } from "next-intl";

import { regionName } from "@/lib/names";
import { pickerRegions, type RegionCount } from "@/lib/regions";

import ui from "./ui/controls.module.css";

export function RegionPicker(props: {
  id: string;
  region: string | null;
  regions: RegionCount[];
  onChange: (region: string | null) => void;
}) {
  const t = useTranslations("map");
  const locale = useLocale();
  return (
    <div className={ui.field}>
      <label htmlFor={props.id} className={ui.label}>
        {t("region")}
      </label>
      <select
        id={props.id}
        value={props.region ?? ""}
        onChange={(event) => props.onChange(event.target.value || null)}
        className={ui.control}
      >
        <option value="">{t("world")}</option>
        {pickerRegions(props.regions).map((region) => (
          <option key={region} value={region}>
            {regionName(region, locale)}
          </option>
        ))}
      </select>
    </div>
  );
}
