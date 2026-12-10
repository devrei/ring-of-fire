"""Export the quakes table for the browser.

Run:  uv run python -m ringfire.export

Writes web/public/data/quakes.parquet. Parquet is a compressed column file
that DuckDB in the browser (DuckDB-WASM) queries directly, so the public demo
runs real SQL on the real catalogue with no server.
"""

import duckdb

from . import ROOT
from .db import DB

OUT = ROOT / "web" / "public" / "data" / "quakes.parquet"


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with duckdb.connect(str(DB), read_only=True) as con:
        con.execute("SET TimeZone = 'UTC'")
        con.execute(
            f"""
            COPY (
                SELECT id, time, round(lat, 3) AS lat, round(lon, 3) AS lon,
                       round(depth_km, 1) AS depth_km, mag, region, place
                FROM quakes ORDER BY time
            ) TO '{OUT}' (FORMAT parquet, COMPRESSION zstd)
            """
        )
    print(f"wrote {OUT} ({OUT.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
