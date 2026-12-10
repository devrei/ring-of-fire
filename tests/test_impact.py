"""Matching a USGS quake to its NOAA record, with hand-made records (no network)."""

from datetime import date

from ringfire import impact

TOHOKU = {"day": date(2011, 3, 11), "lat": 38.30, "lon": 142.37, "mag": 9.1}


def rec(id, y, m, d, lat, lon, **extra):
    return {"id": id, "year": y, "month": m, "day": d, "latitude": lat, "longitude": lon, **extra}


def test_matches_same_day_and_nearest():
    records = [
        rec(1, 2011, 3, 11, 36.0, 141.0),  # same day, ~280 km away
        rec(2, 2011, 3, 11, 38.3, 142.4),  # same day, right there
        rec(3, 2011, 3, 9, 38.3, 142.4),  # two days early: a foreshock
    ]
    assert impact.match(TOHOKU, records)["id"] == 2


def test_skips_a_nearer_aftershock_of_other_magnitude():
    records = [
        rec(1, 2011, 3, 11, 38.3, 142.4, eqMagnitude=7.9),  # same day, right there: aftershock
        rec(2, 2011, 3, 11, 38.1, 142.9, eqMagnitude=9.1),  # the main shock, a little further
    ]
    assert impact.match(TOHOKU, records)["id"] == 2


def test_no_match_when_far_or_other_day():
    records = [rec(1, 2011, 3, 11, 10.0, 125.0), rec(2, 2011, 4, 11, 38.3, 142.4)]
    assert impact.match(TOHOKU, records) is None


def test_impact_prefers_totals():
    r = rec(9, 2011, 3, 11, 38.3, 142.4, deaths=1474, deathsTotal=18428, tsunamiEventId=5413)
    assert impact.impact(r) == {"noaa_id": 9, "deaths": 18428, "damage_musd": None, "tsunami": True}
    assert impact.impact(None)["deaths"] is None
