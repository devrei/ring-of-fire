"""Where every dataset comes from, and the licence that comes with it.

Keeping the URLs and credits in one place means the README, the web app's
credits line and the download script never disagree.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Source:
    name: str
    url: str
    licence: str
    credit: str  # the line shown to viewers


# USGS FDSN event web service. It returns at most 20,000 events per request,
# so we ask for one year at a time (about 8,500 quakes of magnitude 4.5+).
USGS_QUERY = "https://earthquake.usgs.gov/fdsnws/event/1/query"
USGS_COUNT = "https://earthquake.usgs.gov/fdsnws/event/1/count"
USGS_LIMIT = 20_000

USGS = Source(
    name="USGS earthquake catalog",
    url="https://earthquake.usgs.gov/earthquakes/search/",
    licence="Public domain (U.S. Government)",
    credit="Earthquake data: U.S. Geological Survey",
)

PLATES = Source(
    name="Tectonic plate boundaries (PB2002)",
    url="https://github.com/fraxen/tectonicplates",
    licence="ODC-BY 1.0",
    credit="Plate boundaries: Peter Bird (2003), Hugo Ahlenius / Nordpil",
)
PLATES_BOUNDARIES = (
    "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json"
)
PLATES_POLYGONS = (
    "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_plates.json"
)

ALL = [USGS, PLATES]
