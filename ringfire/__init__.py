"""Ring of Fire: earthquake charts and reports from USGS data."""

import pathlib

# The repository root, so every step reads and writes the same files
# whichever folder it is run from.
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
