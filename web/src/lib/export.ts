import { type Filter, filterWhere } from "./filter.ts";
import { type Country, countrySqlPredicate } from "./countries.ts";

export type ExportRow = {
  id: string;
  occurred: string;
  magnitude: number;
  depth_km: number;
  region: string;
  place: string;
  latitude: number;
  longitude: number;
};

export const EXPORT_COLUMNS: (keyof ExportRow)[] = [
  "id",
  "occurred",
  "magnitude",
  "depth_km",
  "region",
  "place",
  "latitude",
  "longitude",
];

/** Exact filtered event rows for a preview or an on-demand full export. */
function rowsQuery(where: string, limit?: number): string {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new RangeError("Export limit must be a positive integer");
  }
  return `
    SELECT id, strftime(time, '%Y-%m-%dT%H:%M:%SZ') AS occurred,
           mag AS magnitude, depth_km, region, place,
           lat AS latitude, lon AS longitude${limit ? ", count(*) OVER () AS total" : ""}
    FROM quakes ${where}
    ORDER BY time DESC${limit ? ` LIMIT ${limit}` : ""}
  `;
}

export function earthquakeExportQuery(filter: Filter, limit?: number): string {
  return rowsQuery(filterWhere(filter), limit);
}

export function countryExportQuery(country: Country, limit?: number): string {
  return rowsQuery(`WHERE ${countrySqlPredicate(country)}`, limit);
}

/**
 * Text that starts like a formula (=, +, -, @) gets a leading apostrophe so a
 * spreadsheet shows it instead of running it. Numbers pass through unchanged:
 * negative latitudes, longitudes and depths are data, not formulas.
 */
function spreadsheetSafe(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "number") return String(value);
  const text = String(value);
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function csvCell(value: unknown): string {
  const text = spreadsheetSafe(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function rowsToCsv(rows: ExportRow[]): string {
  return [
    EXPORT_COLUMNS.join(","),
    ...rows.map((row) => EXPORT_COLUMNS.map((column) => csvCell(row[column])).join(",")),
  ].join("\r\n");
}

export function rowsToTsv(rows: ExportRow[]): string {
  return [
    EXPORT_COLUMNS.join("\t"),
    ...rows.map((row) => EXPORT_COLUMNS.map((column) => spreadsheetSafe(row[column]).replaceAll("\t", " ")).join("\t")),
  ].join("\n");
}

export function rowsToJson(rows: ExportRow[]): string {
  return JSON.stringify(rows, null, 2);
}

export function exportFilename(region: string | null, extension: "csv" | "json", day: string): string {
  const scope = (region ?? "world").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `earthquakes-${scope || "selection"}-${day}.${extension}`;
}
