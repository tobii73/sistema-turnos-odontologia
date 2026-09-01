from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest

from app.config import settings
from app.core.security import hash_password
from app.models import Appointment, DentistAvailability, DentistProfile, User, UserRole


pytestmark = pytest.mark.integration


def authorization(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def login(client, email: str, password: str) -> str:
    response = client.post(
        "/auth/login",
        data={"username": email, "password": password},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def test_complete_appointment_flow_and_occupied_slot(client, db):
    password = "ClaveSegura123"
    dentist = User(
        full_name="Odontóloga Prueba",
        email="dentista@example.com",
        password_hash=hash_password(password),
        role=UserRole.DENTIST,
    )
    patient = User(
        full_name="Paciente Prueba",
        email="paciente@example.com",
        password_hash=hash_password(password),
        role=UserRole.PATIENT,
    )
    db.add_all([dentist, patient])
    db.flush()
    db.add(
        DentistProfile(
            user_id=dentist.id,
            license_number="TEST-001",
            specialty="Odontología general",
            biography=None,
        )
    )

    local_zone = ZoneInfo(settings.app_timezone)
    target_date = datetime.now(local_zone).date() + timedelta(days=1)
    db.add(
        DentistAvailability(
            dentist_id=dentist.id,
            day_of_week=target_date.weekday(),
            start_time=time(9, 0),
            end_time=time(11, 0),
        )
    )
    db.commit()

    patient_token = login(client, patient.email, password)
    dentist_token = login(client, dentist.email, password)
    starts_at = datetime.combine(target_date, time(9, 0), tzinfo=local_zone)

    slots_before = client.get(
        f"/dentists/{dentist.id}/available-slots",
        params={"target_date": target_date.isoformat()},
    )
    assert slots_before.status_code == 200
    assert len(slots_before.json()) == 4

    create_response = client.post(
        "/appointments",
        headers=authorization(patient_token),
        json={
            "dentist_id": dentist.id,
            "starts_at": starts_at.isoformat(),
            "reason": "Control general",
        },
    )
    assert create_response.status_code == 201
    appointment_id = create_response.json()["id"]
    assert create_response.json()["status"] == "pending"
    assert create_response.json()["patient"]["full_name"] == patient.full_name
    assert create_response.json()["dentist"]["full_name"] == dentist.full_name
    assert create_response.json()["dentist"]["specialty"] == "Odontología general"

    duplicate_response = client.post(
        "/appointments",
        headers=authorization(patient_token),
        json={
            "dentist_id": dentist.id,
            "starts_at": starts_at.isoformat(),
            "reason": "Otro control",
        },
    )
    assert duplicate_response.status_code == 409

    slots_after = client.get(
        f"/dentists/{dentist.id}/available-slots",
        params={"target_date": target_date.isoformat()},
    )
    assert slots_after.status_code == 200
    assert len(slots_after.json()) == 3

    confirm_response = client.patch(
        f"/appointments/{appointment_id}/confirm",
        headers=authorization(dentist_token),
    )
    assert confirm_response.status_code == 200
    assert confirm_response.json()["status"] == "confirmed"

    premature_response = client.patch(
        f"/appointments/{appointment_id}/complete",
        headers=authorization(dentist_token),
    )
    assert premature_response.status_code == 409

    appointment = db.get(Appointment, appointment_id)
    appointment.starts_at = datetime.now(local_zone) - timedelta(hours=1)
    appointment.ends_at = appointment.starts_at + timedelta(minutes=30)
    db.commit()

    complete_response = client.patch(
        f"/appointments/{appointment_id}/complete",
        headers=authorization(dentist_token),
    )
    assert complete_response.status_code == 200
    assert complete_response.json()["status"] == "completed"
