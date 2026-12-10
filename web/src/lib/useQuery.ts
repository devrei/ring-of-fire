"use client";

import { useEffect, useState } from "react";

import { query } from "./quakes";

export type QueryState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; rows: T[] };

/** Run one SQL query when the component mounts (or the SQL changes). */
export function useQuery<T>(sql: string): QueryState<T> {
  const [state, setState] = useState<QueryState<T>>({ status: "loading" });
  useEffect(() => {
    let live = true;
    query<T>(sql).then(
      (rows) => live && setState({ status: "done", rows }),
      (err: unknown) => live && setState({ status: "error", message: String(err) }),
    );
    return () => {
      live = false;
    };
  }, [sql]);
  return state;
}
