import { sqlText } from "./sql.ts";
import { UNITED_STATES_REGIONS } from "./regions.ts";

export type Country = { code: string; regions: readonly string[] };

// Countries and ISO-3166 territories represented by at least 20 catalogue
// events. Oceanic regions and ambiguous labels such as the U.S. state Georgia
// are deliberately excluded. Aliases share one canonical ISO route.
export const COUNTRIES: readonly Country[] = [
  { code: "US", regions: UNITED_STATES_REGIONS },
  { code: "ID", regions: ["Indonesia"] },
  { code: "JP", regions: ["Japan"] },
  { code: "PG", regions: ["Papua New Guinea"] },
  { code: "PH", regions: ["Philippines"] },
  { code: "TO", regions: ["Tonga"] },
  { code: "RU", regions: ["Russia"] },
  { code: "CL", regions: ["Chile"] },
  { code: "VU", regions: ["Vanuatu"] },
  { code: "SB", regions: ["Solomon Islands"] },
  { code: "NZ", regions: ["New Zealand"] },
  { code: "PE", regions: ["Peru"] },
  { code: "CN", regions: ["China"] },
  { code: "MX", regions: ["Mexico"] },
  { code: "IN", regions: ["India"] },
  { code: "AR", regions: ["Argentina"] },
  { code: "FJ", regions: ["Fiji"] },
  { code: "NC", regions: ["New Caledonia"] },
  { code: "MP", regions: ["Northern Mariana Islands"] },
  { code: "TL", regions: ["Timor Leste"] },
  { code: "GU", regions: ["Guam"] },
  { code: "GR", regions: ["Greece"] },
  { code: "IR", regions: ["Iran"] },
  { code: "TW", regions: ["Taiwan"] },
  { code: "AF", regions: ["Afghanistan"] },
  { code: "CO", regions: ["Colombia"] },
  { code: "GT", regions: ["Guatemala"] },
  { code: "TR", regions: ["Turkey"] },
  { code: "NI", regions: ["Nicaragua"] },
  { code: "SV", regions: ["El Salvador"] },
  { code: "PK", regions: ["Pakistan"] },
  { code: "EC", regions: ["Ecuador"] },
  { code: "MM", regions: ["Myanmar", "Burma (Myanmar)", "Burma"] },
  { code: "PA", regions: ["Panama"] },
  { code: "FM", regions: ["Micronesia", "Federated States of Micronesia"] },
  { code: "TJ", regions: ["Tajikistan"] },
  { code: "IS", regions: ["Iceland"] },
  { code: "CA", regions: ["Canada"] },
  { code: "WF", regions: ["Wallis and Futuna"] },
  { code: "CR", regions: ["Costa Rica"] },
  { code: "BO", regions: ["Bolivia"] },
  { code: "NP", regions: ["Nepal"] },
  { code: "PT", regions: ["Portugal"] },
  { code: "KG", regions: ["Kyrgyzstan"] },
  { code: "ET", regions: ["Ethiopia"] },
  { code: "VE", regions: ["Venezuela"] },
  { code: "SJ", regions: ["Svalbard and Jan Mayen"] },
  { code: "IT", regions: ["Italy"] },
  { code: "TZ", regions: ["Tanzania"] },
  { code: "YE", regions: ["Yemen"] },
  { code: "SO", regions: ["Somalia"] },
  { code: "DJ", regions: ["Djibouti"] },
  { code: "YT", regions: ["Mayotte"] },
  { code: "AU", regions: ["Australia"] },
  { code: "DO", regions: ["Dominican Republic"] },
  { code: "HN", regions: ["Honduras"] },
  { code: "DZ", regions: ["Algeria"] },
  { code: "CD", regions: ["Democratic Republic of the Congo"] },
  { code: "MU", regions: ["Mauritius"] },
  { code: "MN", regions: ["Mongolia"] },
  { code: "GP", regions: ["Guadeloupe"] },
  { code: "ZA", regions: ["South Africa"] },
  { code: "KZ", regions: ["Kazakhstan"] },
  { code: "PR", regions: ["Puerto Rico"] },
  { code: "HT", regions: ["Haiti"] },
  { code: "TM", regions: ["Turkmenistan"] },
  { code: "AZ", regions: ["Azerbaijan"] },
  { code: "VI", regions: ["U.S. Virgin Islands"] },
  { code: "MA", regions: ["Morocco"] },
  { code: "AL", regions: ["Albania"] },
  { code: "IQ", regions: ["Iraq"] },
  { code: "WS", regions: ["Samoa"] },
  { code: "ZW", regions: ["Zimbabwe"] },
  { code: "RO", regions: ["Romania"] },
  { code: "AG", regions: ["Antigua and Barbuda"] },
  { code: "PW", regions: ["Palau"] },
  { code: "BR", regions: ["Brazil"] },
  { code: "UZ", regions: ["Uzbekistan"] },
  { code: "UG", regions: ["Uganda"] },
  { code: "ER", regions: ["Eritrea"] },
  { code: "TT", regions: ["Trinidad and Tobago"] },
  { code: "SA", regions: ["Saudi Arabia"] },
  { code: "CU", regions: ["Cuba"] },
  { code: "PL", regions: ["Poland"] },
  { code: "MW", regions: ["Malawi"] },
  { code: "MQ", regions: ["Martinique"] },
  { code: "KY", regions: ["Cayman Islands"] },
  { code: "MZ", regions: ["Mozambique"] },
  { code: "ES", regions: ["Spain"] },
  { code: "BB", regions: ["Barbados"] },
  { code: "DM", regions: ["Dominica"] },
  { code: "AI", regions: ["Anguilla"] },
  { code: "HR", regions: ["Croatia"] },
  { code: "ZM", regions: ["Zambia"] },
  { code: "BD", regions: ["Bangladesh"] },
  { code: "VN", regions: ["Vietnam"] },
  { code: "RW", regions: ["Rwanda"] },
  { code: "MY", regions: ["Malaysia"] },
  { code: "CY", regions: ["Cyprus"] },
  { code: "AS", regions: ["American Samoa"] },
  { code: "GL", regions: ["Greenland"] },
  { code: "MG", regions: ["Madagascar"] },
  { code: "LA", regions: ["Laos"] },
  { code: "SD", regions: ["Sudan"] },
  { code: "OM", regions: ["Oman"] },
  { code: "TH", regions: ["Thailand"] },
  { code: "FR", regions: ["France"] },
] as const;

const byCode = new Map(COUNTRIES.map((country) => [country.code, country]));

export function countryByCode(code: string): Country | undefined {
  return byCode.get(code.toUpperCase());
}

export function countryName(code: string, locale: string): string {
  return new Intl.DisplayNames([locale], { type: "region" }).of(code.toUpperCase()) ?? code.toUpperCase();
}

/** ISO alpha-2 code as a Unicode regional-indicator flag. */
export function countryFlag(code: string): string {
  const canonical = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(canonical)) return "";
  return String.fromCodePoint(...[...canonical].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

export function countrySqlPredicate(country: Country): string {
  return `region IN (${country.regions.map(sqlText).join(", ")})`;
}

export function countrySummaryQuery(country: Country): string {
  return `
    SELECT count(*) AS events, max(mag) AS strongest,
           round(median(depth_km), 1) AS median_depth,
           strftime(max(time), '%Y-%m-%dT%H:%M:%SZ') AS latest
    FROM quakes WHERE ${countrySqlPredicate(country)}
  `;
}
