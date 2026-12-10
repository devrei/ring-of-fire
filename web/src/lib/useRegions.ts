"use client";

import { agentRegions, REGION_COUNTS_SQL, type RegionCount } from "./regions";
import { useQuery } from "./useQuery";

/** The catalogue's regions with their counts, and the list the AI may choose from. */
export function useRegions(): { loaded: boolean; rows: RegionCount[]; forAgent: string[] } {
  const result = useQuery<RegionCount>(REGION_COUNTS_SQL);
  const rows = result.status === "done" ? result.rows : [];
  return { loaded: result.status === "done", rows, forAgent: agentRegions(rows) };
}
