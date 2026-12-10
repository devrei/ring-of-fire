"""Download and shrink the map layers the website draws.

Run:  uv run python -m ringfire.geo     (writes web/public/geo/*.json)

Natural Earth (public domain) gives land and country borders; PB2002 gives
the plate boundaries. Coordinates are rounded to 3 decimals (about 100 m),
far finer than a world map can show, which roughly halves the file sizes.
"""

import json
import pathlib
import urllib.request

from . import sources
from .fetch import HEADERS

OUT = pathlib.Path("web/public/geo")
NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
LAYERS = {
    "land.json": (NE + "ne_50m_land.geojson", []),
    "borders.json": (NE + "ne_50m_admin_0_boundary_lines_land.geojson", []),
    "plates.json": (sources.PLATES_BOUNDARIES, ["Name", "Type"]),
}


def _round(coords):
    if isinstance(coords, (int, float)):
        return round(coords, 3)
    return [_round(c) for c in coords]


def shrink(collection: dict, keep: list[str]) -> dict:
    """Round coordinates and keep only the named properties."""
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {k: f["properties"].get(k) for k in keep},
                "geometry": {
                    "type": f["geometry"]["type"],
                    "coordinates": _round(f["geometry"]["coordinates"]),
                },
            }
            for f in collection["features"]
            if f.get("geometry")
        ],
    }


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (url, keep) in LAYERS.items():
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = json.load(resp)
        path = OUT / name
        path.write_text(json.dumps(shrink(data, keep), separators=(",", ":")))
        print(f"{path}: {path.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
