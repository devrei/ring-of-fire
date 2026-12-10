// Translating the words inside the earthquake data.
//
// USGS writes places in English: "25 km SW of Kablalan, Philippines".
// We can translate the parts that come from a closed list: the distance, the
// compass direction and the country (via the browser's own country names,
// Intl.DisplayNames). Town names and sea areas ("Fiji region") have no
// reliable translation source, so they stay as USGS writes them.

// Country names USGS uses that differ from the browser's English list.
const ALIASES: Record<string, string> = {
  Turkey: "TR",
  Burma: "MM",
  "Burma (Myanmar)": "MM",
  Myanmar: "MM",
  "Ivory Coast": "CI",
  "East Timor": "TL",
  "Timor Leste": "TL",
  "Democratic Republic of the Congo": "CD",
  Congo: "CG",
  "Federated States of Micronesia": "FM",
  "Cape Verde": "CV",
  Swaziland: "SZ",
  Macedonia: "MK",
  "Czech Republic": "CZ",
};

let codeByName: Map<string, string> | null = null;
const namesIn = new Map<string, Intl.DisplayNames>();

/** ISO country code for an English country name, or undefined for sea areas, states and towns. */
function countryCode(name: string): string | undefined {
  if (!codeByName) {
    codeByName = new Map();
    const en = new Intl.DisplayNames(["en"], { type: "region" });
    for (let a = 65; a <= 90; a++) {
      for (let b = 65; b <= 90; b++) {
        const code = String.fromCharCode(a, b);
        try {
          const n = en.of(code);
          // The browser writes "Wallis & Futuna"; USGS writes "Wallis and Futuna".
          if (n && n !== code) codeByName.set(n.replaceAll(" & ", " and "), code);
        } catch {
          // not a region code
        }
      }
    }
  }
  return ALIASES[name] ?? codeByName.get(name);
}

/** A region or country name in the viewer's language, when we can translate it. */
export function regionName(name: string, locale: string): string {
  if (locale === "en") return name;
  const code = countryCode(name);
  if (!code) return name;
  let dn = namesIn.get(locale);
  if (!dn) {
    dn = new Intl.DisplayNames([locale], { type: "region" });
    namesIn.set(locale, dn);
  }
  return dn.of(code) ?? name;
}

type PlaceMessages = (key: string, values?: Record<string, string>) => string;

const NEAR = /^(\d+) km ([NSEW]{1,3}) of (.+), ([^,]+)$/;
const PAIR = /^(.+), ([^,]+)$/;

/** "25 km SW of Kablalan, Philippines" in the viewer's language (town names unchanged). */
export function placeName(place: string, locale: string, t: PlaceMessages): string {
  if (locale === "en") return place;
  const near = NEAR.exec(place);
  if (near) {
    const [, km, dir, town, country] = near;
    return t("near", {
      km: formatNumber(Number(km), locale),
      dir: t(`dirs.${dir}`),
      town,
      country: regionName(country, locale),
    });
  }
  const pair = PAIR.exec(place);
  // Only when the last part is a real country: named quakes such as
  // "2010 Maule, Chile Earthquake" stay exactly as written.
  if (pair && countryCode(pair[2])) return t("pair", { rest: pair[1], country: regionName(pair[2], locale) });
  return regionName(place, locale);
}

export function formatNumber(n: number, locale: string, digits?: number): string {
  return new Intl.NumberFormat(locale, digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** Money in US dollars, short form in the viewer's language ("$10B", "US$100억"). */
export function formatUsd(millions: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(millions * 1e6);
}

/** A calendar date ("2026-06-07") in the viewer's language. Dates are UTC, like the data. */
export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

/** A catalogue timestamp in the viewer's language, always identified as UTC. */
export function formatDateTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(iso));
}
