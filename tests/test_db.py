"""Tests for the database build, using a tiny hand-made CSV (no network)."""

import duckdb

from ringfire import db

HEADER = "time,latitude,longitude,depth,mag,magType,nst,gap,dmin,rms,net,id,updated,place,type,horizontalError,depthError,magError,magNst,status,locationSource,magSource\n"
ROWS = [
    # the same quake twice (in two yearly files); the newer update must win
    '2024-12-31T23:59:00Z,10,125,30,5.0,mb,,,,,us,a1,2025-01-02T00:00:00Z,"50 km E of Sulangan, Philippines",earthquake,,,,,reviewed,us,us\n',
    '2024-12-31T23:59:00Z,10,125,30,5.1,mww,,,,,us,a1,2025-03-01T00:00:00Z,"50 km E of Sulangan, Philippines",earthquake,,,,,reviewed,us,us\n',
    '2025-01-05T10:00:00Z,-42,-16,10,5.2,mb,,,,,us,b2,2025-03-01T00:00:00Z,"southern Mid-Atlantic Ridge",earthquake,,,,,reviewed,us,us\n',
    '2025-01-06T10:00:00Z,35,139,100,4.8,mb,,,,,us,c3,2025-03-01T00:00:00Z,"12 km NNE of Tokyo, Japan",earthquake,,,,,reviewed,us,us\n',
    '2025-01-07T10:00:00Z,35,139,0,4.6,mb,,,,,us,d4,2025-03-01T00:00:00Z,"Fiji region",quarry blast,,,,,reviewed,us,us\n',
    # postal codes instead of names
    '2025-01-08T10:00:00Z,35.7,-117.5,8,4.9,ml,,,,,ci,e5,2025-03-01T00:00:00Z,"10 km NE of Ridgecrest, CA",earthquake,,,,,reviewed,ci,ci\n',
    '2025-01-09T10:00:00Z,32.3,-115.3,10,4.7,ml,,,,,ci,f6,2025-03-01T00:00:00Z,"20 km S of Mexicali, B.C., MX",earthquake,,,,,reviewed,ci,ci\n',
    # named quakes
    '2025-01-10T10:00:00Z,-36,-73,20,8.8,mww,,,,,us,g7,2025-03-01T00:00:00Z,"2010 Maule, Chile Earthquake",earthquake,,,,,reviewed,us,us\n',
    '2025-01-11T10:00:00Z,38,-118,8,6.5,mww,,,,,nn,h8,2025-03-01T00:00:00Z,"Monte Cristo Range, NV Earthquake",earthquake,,,,,reviewed,nn,nn\n',
]


def make_raw(tmp_path):
    (tmp_path / "usgs-2024.csv").write_text(HEADER + ROWS[0])
    (tmp_path / "usgs-2025.csv").write_text(HEADER + "".join(ROWS[1:]))
    return tmp_path


def test_build_dedupes_and_keeps_newest(tmp_path):
    con = duckdb.connect()
    n = db.build(con, make_raw(tmp_path))
    assert n == 7  # a1 once, b2, c3, e5, f6, g7, h8; the quarry blast is left out
    assert con.execute("SELECT mag, mag_type FROM quakes WHERE id = 'a1'").fetchone() == (5.1, "mww")


def test_region_from_place(tmp_path):
    con = duckdb.connect()
    db.build(con, make_raw(tmp_path))
    regions = dict(con.execute("SELECT id, region FROM quakes").fetchall())
    assert regions == {
        "a1": "Philippines",
        "b2": "southern Mid-Atlantic Ridge",
        "c3": "Japan",
        "e5": "California",
        "f6": "Mexico",
        "g7": "Chile",
        "h8": "Nevada",
    }
