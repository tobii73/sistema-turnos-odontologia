from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import CurrentDentist
from app.models import DentistAvailability, DentistProfile, User, UserRole
from app.schemas import (
    DentistAvailabilityCreate,
    DentistAvailabilityResponse,
    DentistPublicResponse,
)


router = APIRouter(prefix="/dentists", tags=["dentists"])
DatabaseSession = Annotated[Session, Depends(get_db)]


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
