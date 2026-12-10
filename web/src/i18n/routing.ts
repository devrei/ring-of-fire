import { defineRouting } from "next-intl/routing";

// English is the default; the language is part of the address (/ko/), so a
// shared link opens in the sender's language.
export const routing = defineRouting({
  locales: ["en", "es", "fil", "ko", "ar", "hi"],
  defaultLocale: "en",
});

export type Locale = (typeof routing.locales)[number];

/** Each language's own name (shown in the picker) and writing direction. */
export const LANGUAGES: Record<Locale, { name: string; dir: "ltr" | "rtl" }> = {
  en: { name: "English", dir: "ltr" },
  es: { name: "Español", dir: "ltr" },
  fil: { name: "Filipino (Tagalog)", dir: "ltr" },
  ko: { name: "한국어", dir: "ltr" },
  ar: { name: "العربية", dir: "rtl" },
  hi: { name: "हिन्दी", dir: "ltr" },
};
