from datetime import datetime
from zoneinfo import ZoneInfo

from app.routers.dentists import next_half_hour


ZONE = ZoneInfo("America/Argentina/Buenos_Aires")


def test_aligned_time_is_not_modified():
    value = datetime(2030, 1, 1, 9, 30, tzinfo=ZONE)

    assert next_half_hour(value) == value


def test_time_is_rounded_to_the_next_half_hour():
    value = datetime(2030, 1, 1, 9, 10, tzinfo=ZONE)

    assert next_half_hour(value).strftime("%H:%M") == "09:30"


def test_time_after_half_past_is_rounded_to_the_next_hour():
    value = datetime(2030, 1, 1, 9, 45, tzinfo=ZONE)

    assert next_half_hour(value).strftime("%H:%M") == "10:00"
