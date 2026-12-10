import { sqlText } from "./sql.ts";
import { UNITED_STATES_REGIONS } from "./regions.ts";

export type Country = { code: string; regions: readonly string[] };

/**
 * Country names USGS uses that differ from the browser's English names, with
 * their ISO code. The one alias table: country pages query every name listed
 * here for their code, and names.ts translates them.
 */
export const USGS_COUNTRY_ALIASES: Readonly<Record<string, string>> = {
  Turkey: "TR",
  "Burma (Myanmar)": "MM",
  Burma: "MM",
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

/** The main USGS name for a country, followed by its other USGS names. */
function withAliases(code: string, name: string): readonly string[] {
  const aliases = Object.keys(USGS_COUNTRY_ALIASES).filter((alias) => USGS_COUNTRY_ALIASES[alias] === code && alias !== name);
  return [name, ...aliases];
}

// Countries and ISO-3166 territories represented by at least 20 catalogue
// events, each with the main name USGS uses. Oceanic regions and ambiguous
// labels such as the U.S. state Georgia are deliberately excluded.
const MAIN_NAMES: readonly (readonly [code: string, name: string])[] = [
  ["ID", "Indonesia"],
  ["JP", "Japan"],
  ["PG", "Papua New Guinea"],
  ["PH", "Philippines"],
  ["TO", "Tonga"],
  ["RU", "Russia"],
  ["CL", "Chile"],
  ["VU", "Vanuatu"],
  ["SB", "Solomon Islands"],
  ["NZ", "New Zealand"],
  ["PE", "Peru"],
  ["CN", "China"],
  ["MX", "Mexico"],
  ["IN", "India"],
  ["AR", "Argentina"],
  ["FJ", "Fiji"],
  ["NC", "New Caledonia"],
  ["MP", "Northern Mariana Islands"],
  ["TL", "Timor Leste"],
  ["GU", "Guam"],
  ["GR", "Greece"],
  ["IR", "Iran"],
  ["TW", "Taiwan"],
  ["AF", "Afghanistan"],
  ["CO", "Colombia"],
  ["GT", "Guatemala"],
  ["TR", "Turkey"],
  ["NI", "Nicaragua"],
  ["SV", "El Salvador"],
  ["PK", "Pakistan"],
  ["EC", "Ecuador"],
  ["MM", "Myanmar"],
  ["PA", "Panama"],
  ["FM", "Micronesia"],
  ["TJ", "Tajikistan"],
  ["IS", "Iceland"],
  ["CA", "Canada"],
  ["WF", "Wallis and Futuna"],
  ["CR", "Costa Rica"],
  ["BO", "Bolivia"],
  ["NP", "Nepal"],
  ["PT", "Portugal"],
  ["KG", "Kyrgyzstan"],
  ["ET", "Ethiopia"],
  ["VE", "Venezuela"],
  ["SJ", "Svalbard and Jan Mayen"],
  ["IT", "Italy"],
  ["TZ", "Tanzania"],
  ["YE", "Yemen"],
  ["SO", "Somalia"],
  ["DJ", "Djibouti"],
  ["YT", "Mayotte"],
  ["AU", "Australia"],
  ["DO", "Dominican Republic"],
  ["HN", "Honduras"],
  ["DZ", "Algeria"],
  ["CD", "Democratic Republic of the Congo"],
  ["MU", "Mauritius"],
  ["MN", "Mongolia"],
  ["GP", "Guadeloupe"],
  ["ZA", "South Africa"],
  ["KZ", "Kazakhstan"],
  ["PR", "Puerto Rico"],
  ["HT", "Haiti"],
  ["TM", "Turkmenistan"],
  ["AZ", "Azerbaijan"],
  ["VI", "U.S. Virgin Islands"],
  ["MA", "Morocco"],
  ["AL", "Albania"],
  ["IQ", "Iraq"],
  ["WS", "Samoa"],
  ["ZW", "Zimbabwe"],
  ["RO", "Romania"],
  ["AG", "Antigua and Barbuda"],
  ["PW", "Palau"],
  ["BR", "Brazil"],
  ["UZ", "Uzbekistan"],
  ["UG", "Uganda"],
  ["ER", "Eritrea"],
  ["TT", "Trinidad and Tobago"],
  ["SA", "Saudi Arabia"],
  ["CU", "Cuba"],
  ["PL", "Poland"],
  ["MW", "Malawi"],
  ["MQ", "Martinique"],
  ["KY", "Cayman Islands"],
  ["MZ", "Mozambique"],
  ["ES", "Spain"],
  ["BB", "Barbados"],
  ["DM", "Dominica"],
  ["AI", "Anguilla"],
  ["HR", "Croatia"],
  ["ZM", "Zambia"],
  ["BD", "Bangladesh"],
  ["VN", "Vietnam"],
  ["RW", "Rwanda"],
  ["MY", "Malaysia"],
  ["CY", "Cyprus"],
  ["AS", "American Samoa"],
  ["GL", "Greenland"],
  ["MG", "Madagascar"],
  ["LA", "Laos"],
  ["SD", "Sudan"],
  ["OM", "Oman"],
  ["TH", "Thailand"],
  ["FR", "France"],
];

// The United States is the one country USGS names by its parts (its states).
export const COUNTRIES: readonly Country[] = [
  { code: "US", regions: UNITED_STATES_REGIONS },
  ...MAIN_NAMES.map(([code, name]) => ({ code, regions: withAliases(code, name) })),
];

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
