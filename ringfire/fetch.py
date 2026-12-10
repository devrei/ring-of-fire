"""Download earthquake history and plate boundaries into data/raw/.

Run:  uv run python -m ringfire.fetch            (2000 to today)
      uv run python -m ringfire.fetch --from 2020

Each year is one CSV file. Finished years never change much, so they are
downloaded once and kept; the current year is downloaded again every run.
Files are small (about 2 MB a year), and data/ is git-ignored.
"""

import argparse
import datetime as dt
import pathlib
import time
import urllib.parse
import urllib.request

from . import sources
from . import RAW
# A plain client name: no personal details in requests to outside services.
HEADERS = {"User-Agent": "ringfire/0.1 (open-source earthquake charts)"}
MIN_MAGNITUDE = 4.5  # smaller quakes are only recorded well in some countries


def get(url: str) -> bytes:
    """Download one URL with the project's plain client name."""
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read()


def year_params(year: int) -> dict[str, str]:
    """The USGS query for one calendar year (UTC), magnitude 4.5 and up."""
    return {
        "starttime": f"{year}-01-01",
        "endtime": f"{year + 1}-01-01",
        "minmagnitude": str(MIN_MAGNITUDE),
        "eventtype": "earthquake",  # leave out quarry blasts and explosions
        "orderby": "time-asc",
    }


def fetch_year(year: int, *, force: bool = False) -> pathlib.Path:
    path = RAW / f"usgs-{year}.csv"
    if path.exists() and not force:
        return path
    params = year_params(year)
    # Check the size first: one request may not return more than USGS_LIMIT rows.
    count = int(get(sources.USGS_COUNT + "?" + urllib.parse.urlencode(params)))
    if count >= sources.USGS_LIMIT:
        raise RuntimeError(f"{year} has {count} quakes; split the year into halves")
    body = get(sources.USGS_QUERY + "?" + urllib.parse.urlencode({**params, "format": "csv"}))
    path.write_bytes(body)
    print(f"{year}: {count} quakes")
    time.sleep(1)  # be polite to a free public service
    return path


def fetch_plates() -> None:
    for name, url in [
        ("plate-boundaries.json", sources.PLATES_BOUNDARIES),
        ("plates.json", sources.PLATES_POLYGONS),
    ]:
        path = RAW / name
        if not path.exists():
            path.write_bytes(get(url))
            print(f"saved {path}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--from", dest="start", type=int, default=2000)
    args = ap.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    this_year = dt.datetime.now(dt.UTC).year
    for year in range(args.start, this_year + 1):
        fetch_year(year, force=(year == this_year))
    fetch_plates()


if __name__ == "__main__":
    main()
