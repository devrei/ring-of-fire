// The referee for the AI's tool calls. The model never writes SQL: every tool
// takes the same small filter form, and this file decides whether that form is
// usable. Anything wrong goes back to the model in words, so it can correct
// itself on its next turn.

import { CATALOGUE_MIN_MAG, CATALOGUE_START, type Filter } from "../filter.ts";

/** The form the model fills in (the field names it sees). */
export type AiFilter = {
  region?: unknown;
  min_magnitude?: unknown;
  from?: unknown;
  to?: unknown;
};

export type CheckResult = { ok: true; filter: Filter } | { ok: false; problems: string[] };

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function validDay(s: string): boolean {
  if (!ISO_DAY.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** Pull the first JSON object out of a reply (models sometimes add words around it). */
export function parseReply(reply: string): AiFilter | null {
  const start = reply.indexOf("{");
  const end = reply.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const value = JSON.parse(reply.slice(start, end + 1));
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

/** Check the model's form against the real data: known region, sane magnitude, real dates in order. */
export function checkFilter(raw: AiFilter, regions: string[], today: string): CheckResult {
  const problems: string[] = [];

  let region: string | null = null;
  if (raw.region !== null && raw.region !== undefined && raw.region !== "") {
    if (typeof raw.region !== "string") problems.push("region must be a string or null");
    else {
      const found = regions.find((r) => r.toLowerCase() === raw.region!.toString().trim().toLowerCase());
      if (found) region = found;
      else problems.push(`region "${raw.region}" is not in the list of regions; use one from the list, or null for the whole world`);
    }
  }

  let minMagnitude = CATALOGUE_MIN_MAG;
  if (raw.min_magnitude !== null && raw.min_magnitude !== undefined) {
    const m = Number(raw.min_magnitude);
    if (!Number.isFinite(m) || m < 0 || m > 10) problems.push("min_magnitude must be a number from 0 to 10");
    else minMagnitude = Math.max(m, CATALOGUE_MIN_MAG);
  }

  const day = (key: "from" | "to"): string | null => {
    const v = raw[key];
    if (v === null || v === undefined || v === "") return null;
    if (typeof v !== "string" || !validDay(v)) {
      problems.push(`${key} must be a real date written YYYY-MM-DD, or null`);
      return null;
    }
    return v;
  };
  let from = day("from");
  let to = day("to");
  if (from && to && from > to) problems.push("from is after to");
  if (from && from > today) problems.push(`from is in the future (today is ${today})`);
  // Dates outside the catalogue are trimmed to it rather than refused.
  if (from && from < CATALOGUE_START) from = null;
  if (to && to >= today) to = null;

  return problems.length ? { ok: false, problems } : { ok: true, filter: { region, minMagnitude, from, to } };
}
