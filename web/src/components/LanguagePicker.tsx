"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";

import { LANGUAGES, routing } from "@/i18n/routing";

import ui from "./ui/controls.module.css";

/** Each language listed in its own name; choosing one opens the same page in it. */
export function LanguagePicker({ label }: { label: string }) {
  const locale = useLocale();
  const router = useRouter();
  return (
    <div className={ui.field}>
      <label htmlFor="language" className={ui.label}>
        {label}
      </label>
      <select
        id="language"
        value={locale}
        onChange={(e) => router.push(`/${e.target.value}/`)}
        className={ui.control}
      >
        {routing.locales.map((l) => (
          <option key={l} value={l} lang={l}>
            {LANGUAGES[l].name}
          </option>
        ))}
      </select>
    </div>
  );
}
