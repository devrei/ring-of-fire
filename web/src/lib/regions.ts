import { sqlText } from "./sql.ts";

export type RegionCount = { region: string; n: number };

export const REGION_COUNTS_SQL =
  "SELECT region, count(*) AS n FROM quakes GROUP BY 1 HAVING count(*) >= 20 ORDER BY 2 DESC";

// USGS place names identify U.S. earthquakes by state rather than by country.
// This virtual region gives the explorer one recruiter-friendly U.S. selection.
// The pipeline (ringfire/db.py, US_STATES) spells out postal codes such as
// "CA" first, so these full names cover every U.S. quake. Keep both lists in step.
export const UNITED_STATES_REGION = "United States";
export const UNITED_STATES_REGIONS = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon",
  "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah",
  "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

const unitedStates = new Set<string>(UNITED_STATES_REGIONS);

/** Members of a virtual region, or null when the selection is a catalogue region. */
export function regionMembers(region: string): readonly string[] | null {
  return region === UNITED_STATES_REGION ? UNITED_STATES_REGIONS : null;
}

/** Whether one catalogue row belongs to a selected real or virtual region. */
export function regionMatches(selection: string, candidate: string): boolean {
  return selection === UNITED_STATES_REGION ? unitedStates.has(candidate) : selection === candidate;
}

/** Safe SQL predicate for one real or virtual region. */
export function regionSqlPredicate(region: string): string {
  const members = regionMembers(region);
  return members
    ? `region IN (${members.map(sqlText).join(", ")})`
    : `region = ${sqlText(region)}`;
}

/** Regions shown in the compact picker: the U.S. default, then substantial catalogue regions. */
export function pickerRegions(rows: RegionCount[], minimum = 200): string[] {
  return [
    UNITED_STATES_REGION,
    ...rows.filter((row) => row.n >= minimum && row.region !== UNITED_STATES_REGION).map((row) => row.region),
  ];
}

/** Region vocabulary exposed to the earthquake agent. */
export function agentRegions(rows: RegionCount[]): string[] {
  return [UNITED_STATES_REGION, ...rows.map((row) => row.region).filter((region) => region !== UNITED_STATES_REGION)];
}
