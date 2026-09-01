from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError

from app.config import settings
from app.core.dependencies import (
    CurrentDentist,
    CurrentPatient,
    CurrentUser,
    DatabaseSession,
)
from app.models import Appointment, AppointmentStatus, DentistAvailability, User, UserRole
from app.schemas import AppointmentCreate, AppointmentResponse, DentistNoteUpdate


router = APIRouter(prefix="/appointments", tags=["appointments"])


def get_owned_appointment(appointment_id: int, db: DatabaseSession) -> Appointment:
    appointment = db.get(Appointment, appointment_id)
    if appointment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Turno no encontrado",
        )
    return appointment


@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def create_appointment(
    payload: AppointmentCreate,
    current_patient: CurrentPatient,
    db: DatabaseSession,
):
    if payload.starts_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="El turno debe estar en el futuro",
        )

    dentist = db.get(User, payload.dentist_id)
    if (
        dentist is None
        or dentist.role != UserRole.DENTIST
        or not dentist.is_active
        or dentist.dentist_profile is None
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Odontólogo no encontrado",
        )

    ends_at = payload.starts_at + timedelta(minutes=30)
    local_zone = ZoneInfo(settings.app_timezone)
    local_start = payload.starts_at.astimezone(local_zone)
    local_end = ends_at.astimezone(local_zone)
    start_time = local_start.time().replace(tzinfo=None)
    end_time = local_end.time().replace(tzinfo=None)

    availability_exists = db.scalar(
        select(DentistAvailability.id).where(
            DentistAvailability.dentist_id == dentist.id,
            DentistAvailability.day_of_week == local_start.weekday(),
            DentistAvailability.start_time <= start_time,
            DentistAvailability.end_time >= end_time,
        )
    )
    if availability_exists is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El horario no está dentro de la disponibilidad del odontólogo",
        )

    active_statuses = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED]
    conflict = db.scalar(
        select(Appointment.id).where(
            Appointment.status.in_(active_statuses),
            Appointment.starts_at < ends_at,
            Appointment.ends_at > payload.starts_at,
            or_(
                Appointment.dentist_id == dentist.id,
                Appointment.patient_id == current_patient.id,
            ),
        )
    )
    if conflict is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El horario ya no está disponible",
        )

    appointment = Appointment(
        patient_id=current_patient.id,
        dentist_id=dentist.id,
        starts_at=payload.starts_at,
        ends_at=ends_at,
        reason=payload.reason.strip(),
        status=AppointmentStatus.PENDING,
    )
    db.add(appointment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El horario ya no está disponible",
        )
    db.refresh(appointment)
    return appointment


@router.get("/me", response_model=list[AppointmentResponse])
def list_my_appointments(current_user: CurrentUser, db: DatabaseSession):
    if current_user.role == UserRole.PATIENT:
        ownership_filter = Appointment.patient_id == current_user.id
    else:
        ownership_filter = Appointment.dentist_id == current_user.id

    statement = (
        select(Appointment)
        .where(ownership_filter)
        .order_by(Appointment.starts_at)
    )
    return list(db.scalars(statement).all())


@router.patch("/{appointment_id}/confirm", response_model=AppointmentResponse)
def confirm_appointment(
    appointment_id: int,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    appointment = get_owned_appointment(appointment_id, db)
    if appointment.dentist_id != current_dentist.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")
    if appointment.status != AppointmentStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Solo se puede confirmar un turno pendiente",
        )

    appointment.status = AppointmentStatus.CONFIRMED
    db.commit()
    db.refresh(appointment)
    return appointment


@router.patch("/{appointment_id}/reject", response_model=AppointmentResponse)
def reject_appointment(
    appointment_id: int,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    appointment = get_owned_appointment(appointment_id, db)
    if appointment.dentist_id != current_dentist.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")
    if appointment.status != AppointmentStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Solo se puede rechazar un turno pendiente",
        )

    appointment.status = AppointmentStatus.REJECTED
    db.commit()
    db.refresh(appointment)
    return appointment


@router.patch("/{appointment_id}/complete", response_model=AppointmentResponse)
def complete_appointment(
    appointment_id: int,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    appointment = get_owned_appointment(appointment_id, db)
    if appointment.dentist_id != current_dentist.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")
    if appointment.status != AppointmentStatus.CONFIRMED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Solo se puede completar un turno confirmado",
        )
    if appointment.ends_at > datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se puede completar un turno que todavía no finalizó",
        )

    appointment.status = AppointmentStatus.COMPLETED
    db.commit()
    db.refresh(appointment)
    return appointment


@router.patch("/{appointment_id}/cancel", response_model=AppointmentResponse)
def cancel_appointment(
    appointment_id: int,
    current_user: CurrentUser,
    db: DatabaseSession,
):
    appointment = get_owned_appointment(appointment_id, db)
    owns_appointment = (
        appointment.patient_id == current_user.id
        or appointment.dentist_id == current_user.id
    )
    if not owns_appointment:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")
    if appointment.status not in {
        AppointmentStatus.PENDING,
        AppointmentStatus.CONFIRMED,
    }:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El turno no se puede cancelar en su estado actual",
        )

    appointment.status = AppointmentStatus.CANCELLED
    db.commit()
    db.refresh(appointment)
    return appointment


@router.patch("/{appointment_id}/note", response_model=AppointmentResponse)
def update_dentist_note(
    appointment_id: int,
    payload: DentistNoteUpdate,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    appointment = get_owned_appointment(appointment_id, db)
    if appointment.dentist_id != current_dentist.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")

    appointment.dentist_note = payload.dentist_note.strip()
    db.commit()
    db.refresh(appointment)
    return appointment
