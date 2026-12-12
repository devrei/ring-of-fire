import type { Metadata } from "next";

import { routing } from "@/i18n/routing";

// The public address of the site, including any GitHub Pages sub-path, for
// example https://name.github.io/ring-of-fire. Set SITE_URL when building for
// deployment: link previews and the sitemap need full addresses.
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const SITE_NAME = "Ring of Fire";

const OG_IMAGE = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Ring of Fire: a globe of earthquakes tracing the Pacific Ring of Fire, with the line \"See where the Earth moves.\"",
};

// Open Graph wants language_TERRITORY.
const OG_LOCALES: Record<string, string> = {
  en: "en_US", es: "es_ES", fil: "fil_PH", ko: "ko_KR", ar: "ar_AR", hi: "hi_IN",
};

/** The same page in every language, keyed by hreflang. `path` follows the locale, e.g. "charts/". */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) languages[locale] = `/${locale}/${path}`;
  languages["x-default"] = `/${routing.defaultLocale}/${path}`;
  return languages;
}

/**
 * Title, description, canonical address and link-preview tags for one page.
 * Pages must return all of these together: Next.js replaces, not merges,
 * a layout's openGraph when a page sets its own.
 */
export function pageMetadata({
  title, description, path, locale, localized = true,
}: {
  title: string;
  description: string;
  /** Address after the site root (or after the locale when localized), ending in "/" or empty. */
  path: string;
  locale: string;
  /** False for English-only pages that sit outside /<locale>/. */
  localized?: boolean;
}): Metadata {
  const url = localized ? `/${locale}/${path}` : `/${path}`;
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title,
    description,
    alternates: { canonical: url, ...(localized && { languages: languageAlternates(path) }) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: OG_LOCALES[locale] ?? locale,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
