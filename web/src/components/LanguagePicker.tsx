"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";

import { LANGUAGES, routing } from "@/i18n/routing";

/** Each language listed in its own name; choosing one opens the same page in it. */
export function LanguagePicker({ label }: { label: string }) {
  const locale = useLocale();
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language" className="text-sm font-medium">
        {label}
      </label>
      <select
        id="language"
        value={locale}
        onChange={(e) => router.push(`/${e.target.value}/`)}
        className="h-11 rounded-lg border border-[var(--line)] bg-[var(--surface-1)] px-3 text-sm"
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
