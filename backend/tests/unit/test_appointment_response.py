from datetime import datetime, timedelta, timezone

from app.models import Appointment, AppointmentStatus, DentistProfile, User, UserRole
from app.schemas import AppointmentResponse


def test_appointment_response_includes_patient_and_dentist_summaries():
    patient = User(
        id=1,
        full_name="Paciente Prueba",
        email="paciente@example.com",
        password_hash="hash",
        role=UserRole.PATIENT,
    )
    dentist = User(
        id=2,
        full_name="Odontóloga Prueba",
        email="dentista@example.com",
        password_hash="hash",
        role=UserRole.DENTIST,
    )
    dentist.dentist_profile = DentistProfile(
        user_id=2,
        license_number="TEST-001",
        specialty="Ortodoncia",
    )
    starts_at = datetime(2030, 1, 1, 10, 0, tzinfo=timezone.utc)
    appointment = Appointment(
        id=1,
        patient_id=patient.id,
        dentist_id=dentist.id,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(minutes=30),
        reason="Control general",
        status=AppointmentStatus.PENDING,
        created_at=starts_at,
        updated_at=starts_at,
        patient=patient,
        dentist=dentist,
    )

    response = AppointmentResponse.model_validate(appointment)

    assert response.patient.full_name == "Paciente Prueba"
    assert response.dentist.full_name == "Odontóloga Prueba"
    assert response.dentist.specialty == "Ortodoncia"
