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
# a comma; otherwise the whole string is a region name. Notable quakes get a
# name ("2010 Maule, Chile Earthquake"), so a trailing "Earthquake" is dropped.
REGION_SQL = """
    CASE WHEN place LIKE '%,%'
         THEN trim(regexp_replace(regexp_extract(place, ',([^,]*)$', 1),
                                  '\\s+earthquake( sequence)?$', '', 'i'))
         ELSE trim(regexp_replace(place, '^\\d+ km [NSEW]+ of ', ''))
    END
"""

# Some USGS networks write the state or country as a postal code
# ("10 km NE of Ridgecrest, CA"). Spell them out so one place has one name.
US_STATES = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California",
    "CO": "Colorado", "CT": "Connecticut", "DE": "Delaware", "DC": "District of Columbia",
    "FL": "Florida", "GA": "Georgia", "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois",
    "IN": "Indiana", "IA": "Iowa", "KS": "Kansas", "KY": "Kentucky", "LA": "Louisiana",
    "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts", "MI": "Michigan", "MN": "Minnesota",
    "MS": "Mississippi", "MO": "Missouri", "MT": "Montana", "NE": "Nebraska", "NV": "Nevada",
    "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico", "NY": "New York",
    "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma", "OR": "Oregon",
    "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota",
    "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont", "VA": "Virginia",
    "WA": "Washington", "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming",
}
REGION_CODES = {**US_STATES, "MX": "Mexico"}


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
    con.executemany(
        "UPDATE quakes SET region = ? WHERE region = ?",
        [(name, code) for code, name in REGION_CODES.items()],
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
