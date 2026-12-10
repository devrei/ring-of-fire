"use client";

// DuckDB-WASM: the DuckDB database compiled to WebAssembly, running inside the
// visitor's browser. It reads public/data/quakes.parquet (the real USGS
// catalogue, about 5 MB) and answers SQL in milliseconds, so every chart is a
// live query with no server.

import * as duckdb from "@duckdb/duckdb-wasm";

let ready: Promise<duckdb.AsyncDuckDBConnection> | null = null;

async function open(): Promise<duckdb.AsyncDuckDBConnection> {
  // The WebAssembly files load from the jsDelivr CDN (free), and DuckDB picks
  // the fastest build this browser supports.
  const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
  // Browsers only start workers from the page's own origin, so wrap the CDN
  // worker script in a tiny same-origin script.
  const workerUrl = URL.createObjectURL(
    new Blob([`importScripts("${bundle.mainWorker}");`], { type: "text/javascript" }),
  );
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), new Worker(workerUrl));
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  URL.revokeObjectURL(workerUrl);

  const url = new URL(
    `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/quakes.parquet`,
    window.location.href,
  ).href;
  await db.registerFileURL("quakes.parquet", url, duckdb.DuckDBDataProtocol.HTTP, false);
  const conn = await db.connect();
  await conn.query("SET TimeZone = 'UTC'");
  await conn.query("CREATE VIEW quakes AS SELECT * FROM 'quakes.parquet'");
  return conn;
}

/** Run SQL against the quakes view and return plain objects. */
export async function query<T>(sql: string): Promise<T[]> {
  // Share one load between all queries, but forget a failed one (a network
  // blip fetching DuckDB from the CDN) so the next query tries again.
  ready ??= open().catch((error: unknown) => {
    ready = null;
    throw error;
  });
  const conn = await ready;
  const table = await conn.query(sql);
  // DuckDB returns 64-bit integers as BigInt; charts want plain numbers.
  return table.toArray().map((row) => {
    const obj = row.toJSON() as Record<string, unknown>;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "bigint") obj[k] = Number(v);
    }
    return obj as T;
  });
}
