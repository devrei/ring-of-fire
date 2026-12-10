import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { COUNTRIES } from "@/lib/countries";
import { languageAlternates, SITE_URL } from "@/lib/site";

// Written once at build time into out/sitemap.xml.
export const dynamic = "force-static";

const absolute = (path: string) => `${SITE_URL}${path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  const localizedPaths = ["", "charts/", "countries/", ...COUNTRIES.map((c) => `countries/${c.code}/`)];
  const localized = localizedPaths.flatMap((path) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, absolute(href)]),
    );
    return routing.locales.map((locale) => ({
      url: absolute(`/${locale}/${path}`),
      alternates: { languages },
    }));
  });
  return [{ url: absolute("/") }, { url: absolute("/docs/") }, ...localized];
}
