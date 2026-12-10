import { defineRouting } from "next-intl/routing";

// English is the default; the language is part of the address (/ko/), so a
// shared link opens in the sender's language.
export const routing = defineRouting({
  locales: ["en", "es", "fil", "ko", "ar", "hi"],
  defaultLocale: "en",
});

export type Locale = (typeof routing.locales)[number];

/**
 * Each language's own name (shown in the picker), its English name (how the
 * AI is told which language to answer in) and its writing direction.
 */
export const LANGUAGES: Record<Locale, { name: string; english: string; dir: "ltr" | "rtl" }> = {
  en: { name: "English", english: "English", dir: "ltr" },
  es: { name: "Español", english: "Spanish", dir: "ltr" },
  fil: { name: "Filipino (Tagalog)", english: "Filipino (Tagalog)", dir: "ltr" },
  ko: { name: "한국어", english: "Korean", dir: "ltr" },
  ar: { name: "العربية", english: "Arabic", dir: "rtl" },
  hi: { name: "हिन्दी", english: "Hindi", dir: "ltr" },
};
