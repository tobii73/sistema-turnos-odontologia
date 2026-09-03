from datetime import date, datetime, time, timedelta, timezone
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.core.dependencies import CurrentDentist
from app.models import (
    Appointment,
    AppointmentStatus,
    DentistAvailability,
    DentistProfile,
    User,
    UserRole,
)
from app.schemas import (
    AvailableSlotResponse,
    DentistAvailabilityCreate,
    DentistAvailabilityResponse,
    DentistPublicResponse,
    DentistProfileResponse,
    DentistProfileUpdate,
)


router = APIRouter(prefix="/dentists", tags=["dentists"])
DatabaseSession = Annotated[Session, Depends(get_db)]


@router.get("/me/profile", response_model=DentistProfileResponse)
def get_my_profile(current_dentist: CurrentDentist):
    if current_dentist.dentist_profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil no encontrado")
    return current_dentist.dentist_profile


@router.patch("/me/profile", response_model=DentistProfileResponse)
def update_my_profile(
    payload: DentistProfileUpdate,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    profile = current_dentist.dentist_profile
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil no encontrado")
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(profile, field, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(profile)
    return profile


def next_half_hour(value: datetime) -> datetime:
    """Redondea hacia el próximo inicio válido de turno: minuto 00 o 30."""
    if value.second == 0 and value.microsecond == 0 and value.minute in {0, 30}:
        return value

    value = value.replace(second=0, microsecond=0)
    if value.minute < 30:
        return value.replace(minute=30)
    return (value + timedelta(hours=1)).replace(minute=0)


@router.post(
    "/me/availability",
    response_model=DentistAvailabilityResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_my_availability(
    payload: DentistAvailabilityCreate,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    overlap = db.scalar(
        select(DentistAvailability.id).where(
            DentistAvailability.dentist_id == current_dentist.id,
            DentistAvailability.day_of_week == payload.day_of_week,
            DentistAvailability.start_time < payload.end_time,
            DentistAvailability.end_time > payload.start_time,
        )
    )
    if overlap is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El bloque se superpone con otra disponibilidad",
        )

    availability = DentistAvailability(
        dentist_id=current_dentist.id,
        day_of_week=payload.day_of_week,
        start_time=payload.start_time,
        end_time=payload.end_time,
    )
    db.add(availability)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="La disponibilidad ya existe",
        )
    db.refresh(availability)
    return availability


@router.delete("/me/availability/{availability_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_availability(
    availability_id: int,
    current_dentist: CurrentDentist,
    db: DatabaseSession,
):
    availability = db.get(DentistAvailability, availability_id)
    if availability is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disponibilidad no encontrada",
        )
    if availability.dentist_id != current_dentist.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sin permiso")

    db.delete(availability)
    db.commit()


@router.get("", response_model=list[DentistPublicResponse])
def list_dentists(db: DatabaseSession):
    statement = (
        select(User, DentistProfile)
        .join(DentistProfile, DentistProfile.user_id == User.id)
        .where(User.role == UserRole.DENTIST, User.is_active.is_(True))
        .order_by(User.full_name)
    )
    rows = db.execute(statement).all()

    return [
        DentistPublicResponse(
            id=user.id,
            full_name=user.full_name,
            specialty=profile.specialty,
            biography=profile.biography,
        )
        for user, profile in rows
    ]


@router.get("/{dentist_id}", response_model=DentistPublicResponse)
def get_dentist(dentist_id: int, db: DatabaseSession):
    statement = (
        select(User, DentistProfile)
        .join(DentistProfile, DentistProfile.user_id == User.id)
        .where(
            User.id == dentist_id,
            User.role == UserRole.DENTIST,
            User.is_active.is_(True),
        )
    )
    row = db.execute(statement).one_or_none()

    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Odontólogo no encontrado",
        )

    user, profile = row
    return DentistPublicResponse(
        id=user.id,
        full_name=user.full_name,
        specialty=profile.specialty,
        biography=profile.biography,
    )


@router.get(
    "/{dentist_id}/availability",
    response_model=list[DentistAvailabilityResponse],
)
def get_dentist_availability(dentist_id: int, db: DatabaseSession):
    dentist_exists = db.scalar(
        select(User.id).where(
            User.id == dentist_id,
            User.role == UserRole.DENTIST,
            User.is_active.is_(True),
        )
    )
    if dentist_exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Odontólogo no encontrado",
        )

    statement = (
        select(DentistAvailability)
        .where(DentistAvailability.dentist_id == dentist_id)
        .order_by(
            DentistAvailability.day_of_week,
            DentistAvailability.start_time,
        )
    )
    return list(db.scalars(statement).all())


@router.get(
    "/{dentist_id}/available-slots",
    response_model=list[AvailableSlotResponse],
)
def get_available_slots(
    dentist_id: int,
    target_date: date,
    db: DatabaseSession,
):
    """Devuelve los turnos libres de 30 minutos para una fecha determinada."""
    dentist_exists = db.scalar(
        select(User.id).where(
            User.id == dentist_id,
            User.role == UserRole.DENTIST,
            User.is_active.is_(True),
        )
    )
    if dentist_exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Odontólogo no encontrado",
        )

    local_zone = ZoneInfo(settings.app_timezone)
    now = datetime.now(local_zone)
    if target_date < now.date():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="La fecha no puede estar en el pasado",
        )

    availability_statement = (
        select(DentistAvailability)
        .where(
            DentistAvailability.dentist_id == dentist_id,
            DentistAvailability.day_of_week == target_date.weekday(),
        )
        .order_by(DentistAvailability.start_time)
    )
    availability_blocks = list(db.scalars(availability_statement).all())
    if not availability_blocks:
        return []

    local_day_start = datetime.combine(target_date, time.min, tzinfo=local_zone)
    local_day_end = local_day_start + timedelta(days=1)
    active_statuses = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED]
    appointments_statement = select(Appointment).where(
        Appointment.dentist_id == dentist_id,
        Appointment.status.in_(active_statuses),
        Appointment.starts_at < local_day_end.astimezone(timezone.utc),
        Appointment.ends_at > local_day_start.astimezone(timezone.utc),
    )
    busy_appointments = list(db.scalars(appointments_statement).all())

    slots: list[AvailableSlotResponse] = []
    duration = timedelta(minutes=30)
    for block in availability_blocks:
        block_start = datetime.combine(target_date, block.start_time, tzinfo=local_zone)
        block_end = datetime.combine(target_date, block.end_time, tzinfo=local_zone)
        slot_start = next_half_hour(block_start)

        while slot_start + duration <= block_end:
            slot_end = slot_start + duration
            overlaps_busy_appointment = any(
                slot_start < appointment.ends_at.astimezone(local_zone)
                and slot_end > appointment.starts_at.astimezone(local_zone)
                for appointment in busy_appointments
            )
            if slot_start > now and not overlaps_busy_appointment:
                slots.append(
                    AvailableSlotResponse(
                        starts_at=slot_start,
                        ends_at=slot_end,
                    )
                )
            slot_start = slot_end

    return slots
