"""Build the DuckDB database the charts and reports read from.

Run:  uv run python -m ringfire.db      (reads data/raw/, writes data/quakes.duckdb)

Tables:
  quakes   one row per earthquake (time in UTC, depth in km, magnitude)
  plates   one row per plate-boundary segment, kept as GeoJSON text for the map

DuckDB is a database in a single file, made for analytics: grouping 200,000
rows by month takes milliseconds, and it reads CSV files directly.
"""

import pathlib

import duckdb

RAW = pathlib.Path("data/raw")
DB = pathlib.Path("data/quakes.duckdb")

# USGS "place" looks like "92 km S of Lakatoro, Vanuatu" or "southern Mid-Atlantic
# Ridge". The text after the last comma is the country or region when there is
# a comma; otherwise the whole string is a region name.
REGION_SQL = """
    CASE WHEN place LIKE '%,%'
         THEN trim(regexp_extract(place, ',([^,]*)$', 1))
         ELSE trim(regexp_replace(place, '^\\d+ km [NSEW]+ of ', ''))
    END
"""


def build(con: duckdb.DuckDBPyConnection, raw: pathlib.Path = RAW) -> int:
    """Load every data/raw/usgs-*.csv into a fresh quakes table; return the row count."""
    files = sorted(str(p) for p in raw.glob("usgs-*.csv"))
    if not files:
        raise FileNotFoundError(f"no usgs-*.csv in {raw}; run ringfire.fetch first")
    con.execute("DROP TABLE IF EXISTS quakes")
    # DISTINCT ON id: a quake near New Year can appear in two yearly files.
    con.execute(
        f"""
        CREATE TABLE quakes AS
        SELECT DISTINCT ON (id)
            id,
            CAST(time AS TIMESTAMPTZ)  AS time,
            latitude                   AS lat,
            longitude                  AS lon,
            depth                      AS depth_km,
            mag,
            magType                    AS mag_type,
            place,
            {REGION_SQL}               AS region,
            status
        FROM read_csv(?, header = true, union_by_name = true)
        WHERE type = 'earthquake' AND mag IS NOT NULL
        ORDER BY id, updated DESC
        """,
        [files],
    )
    plates = raw / "plate-boundaries.json"
    if plates.exists():
        con.execute("DROP TABLE IF EXISTS plates")
        con.execute(
            "CREATE TABLE plates AS SELECT unnest(features) AS feature FROM read_json(?)",
            [str(plates)],
        )
    return con.execute("SELECT count(*) FROM quakes").fetchone()[0]


def main() -> None:
    DB.parent.mkdir(parents=True, exist_ok=True)
    with duckdb.connect(str(DB)) as con:
        n = build(con)
        first, last = con.execute("SELECT min(time), max(time) FROM quakes").fetchone()
        print(f"{n} quakes, {first:%Y-%m-%d} to {last:%Y-%m-%d}, saved to {DB}")


if __name__ == "__main__":
    main()
