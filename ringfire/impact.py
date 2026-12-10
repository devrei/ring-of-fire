"""Human impact of the 10 strongest earthquakes since 2000.

Run:  uv run python -m ringfire.impact     (writes web/public/data/impact.json)

Each of the 10 strongest quakes in our USGS catalogue is matched to the NOAA
NCEI Significant Earthquake Database (public domain), which records deaths,
damage and whether a tsunami followed. Matching uses date and place, because
the two agencies give the same quake different IDs: within one UTC day either
way (for quakes near midnight), less than 300 km apart, and with magnitudes
that agree to within 0.5, so a large aftershock nearby is not taken for the
main shock.
"""

import json
import math
import pathlib
import urllib.parse
import urllib.request
from datetime import date, timedelta

import duckdb

from .db import DB
from .fetch import HEADERS

NOAA = "https://www.ngdc.noaa.gov/hazel/hazard-service/api/v1/earthquakes"
OUT = pathlib.Path("web/public/data/impact.json")
MAX_KM = 300
MAX_MAG_DIFF = 0.5  # agencies measure magnitude differently, but not by more


def distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance (haversine formula)."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(a))


def match(quake: dict, records: list[dict]) -> dict | None:
    """The NOAA record for a USGS quake: within a day, similar magnitude, nearest within MAX_KM."""
    day = quake["day"]
    best, best_km = None, MAX_KM
    for r in records:
        if not (r.get("year") and r.get("month") and r.get("day")):
            continue
        rday = date(r["year"], r["month"], r["day"])
        if rday not in (day, day + timedelta(days=1), day - timedelta(days=1)):
            continue
        if r.get("latitude") is None or r.get("longitude") is None:
            continue
        mag = r.get("eqMagnitude")
        if mag is not None and abs(mag - quake["mag"]) > MAX_MAG_DIFF:
            continue
        km = distance_km(quake["lat"], quake["lon"], r["latitude"], r["longitude"])
        if km < best_km:
            best, best_km = r, km
    return best


def impact(record: dict | None) -> dict:
    """The fields we show; totals include tsunami and other secondary effects."""
    if record is None:
        return {"noaa_id": None, "deaths": None, "damage_musd": None, "tsunami": None}
    return {
        "noaa_id": record["id"],
        "deaths": record.get("deathsTotal", record.get("deaths")),
        "damage_musd": record.get("damageMillionsDollarsTotal", record.get("damageMillionsDollars")),
        "tsunami": record.get("tsunamiEventId") is not None,
    }


def main() -> None:
    with duckdb.connect(str(DB), read_only=True) as con:
        con.execute("SET TimeZone = 'UTC'")
        cols = ["id", "day", "mag", "lat", "lon", "depth_km", "place"]
        # Equal magnitudes list the earlier quake first, like the site's own lists.
        top = [
            dict(zip(cols, row))
            for row in con.execute(
                "SELECT id, time::DATE, mag, lat, lon, depth_km, place FROM quakes "
                "ORDER BY mag DESC, time LIMIT 10"
            ).fetchall()
        ]
    floor = min(q["mag"] for q in top)
    url = NOAA + "?" + urllib.parse.urlencode({"minYear": 2000, "minEqMagnitude": floor - 0.3})
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=120) as resp:
        records = json.load(resp)["items"]

    rows = []
    for q in top:
        rows.append(
            {
                "usgs_id": q["id"],
                "day": q["day"].isoformat(),
                "mag": q["mag"],
                "depth_km": q["depth_km"],
                "place": q["place"],
                **impact(match(q, records)),
            }
        )
        print(f'{q["day"]} M{q["mag"]} {q["place"][:40]:40} -> {rows[-1]["noaa_id"]}, deaths {rows[-1]["deaths"]}')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"source": "NOAA NCEI Significant Earthquake Database", "quakes": rows}, indent=1))
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
