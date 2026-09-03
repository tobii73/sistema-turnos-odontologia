from datetime import datetime, time, timezone

import pytest
from pydantic import ValidationError

from app.schemas import (
    AppointmentCreate,
    AppointmentReschedule,
    DentistAvailabilityCreate,
    DentistNoteUpdate,
    DentistProfileCreate,
    UserCreate,
)


def test_appointment_accepts_a_half_hour_slot():
    appointment = AppointmentCreate(
        dentist_id=1,
        starts_at=datetime(2030, 1, 1, 10, 30, tzinfo=timezone.utc),
        reason="Control general",
    )

    assert appointment.starts_at.minute == 30


@pytest.mark.parametrize("minute", [1, 15, 45, 59])
def test_appointment_rejects_a_slot_outside_the_grid(minute: int):
    with pytest.raises(ValidationError):
        AppointmentCreate(
            dentist_id=1,
            starts_at=datetime(2030, 1, 1, 10, minute, tzinfo=timezone.utc),
            reason="Control general",
        )


def test_appointment_requires_a_timezone():
    with pytest.raises(ValidationError):
        AppointmentCreate(
            dentist_id=1,
            starts_at=datetime(2030, 1, 1, 10, 0),
            reason="Control general",
        )


def test_reschedule_accepts_an_aligned_timezone_aware_slot():
    payload = AppointmentReschedule(
        starts_at=datetime(2030, 1, 1, 10, 30, tzinfo=timezone.utc),
    )

    assert payload.starts_at.minute == 30


def test_reschedule_rejects_a_slot_without_timezone():
    with pytest.raises(ValidationError):
        AppointmentReschedule(starts_at=datetime(2030, 1, 1, 10, 30))


def test_availability_rejects_an_invalid_range():
    with pytest.raises(ValidationError):
        DentistAvailabilityCreate(
            day_of_week=0,
            start_time=time(12, 0),
            end_time=time(9, 0),
        )


@pytest.mark.parametrize("password", ["solominusculas1", "SOLOMAYUSCULAS1", "SinNumero"])
def test_user_rejects_a_weak_password(password: str):
    with pytest.raises(ValidationError):
        UserCreate(
            full_name="Paciente Prueba",
            email="paciente@example.com",
            password=password,
        )


def test_appointment_rejects_a_reason_with_only_spaces():
    with pytest.raises(ValidationError):
        AppointmentCreate(
            dentist_id=1,
            starts_at=datetime(2030, 1, 1, 10, 0, tzinfo=timezone.utc),
            reason="   ",
        )


def test_dentist_note_rejects_only_spaces():
    with pytest.raises(ValidationError):
        DentistNoteUpdate(dentist_note="   ")


def test_user_rejects_a_name_with_only_spaces():
    with pytest.raises(ValidationError):
        UserCreate(
            full_name="   ",
            email="paciente@example.com",
            password="ClaveSegura1",
        )


def test_dentist_profile_rejects_blank_required_fields():
    with pytest.raises(ValidationError):
        DentistProfileCreate(
            license_number="   ",
            specialty="   ",
        )
