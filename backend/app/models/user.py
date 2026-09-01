from datetime import datetime
from enum import Enum as PythonEnum

from sqlalchemy import Boolean, DateTime, Enum, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.appointment import Appointment
    from app.models.dentist_availability import DentistAvailability
    from app.models.dentist_profile import DentistProfile

class UserRole(str, PythonEnum):
    PATIENT = "patient"
    DENTIST = "dentist"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
    )
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(
        Enum(
            UserRole,
            name="user_role",
            values_callable=lambda enum_class: [
                role.value for role in enum_class
            ],
        )
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default="true",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
    patient_appointments: Mapped[list["Appointment"]] = relationship(
        foreign_keys="Appointment.patient_id",
        back_populates="patient",
    )

    dentist_appointments: Mapped[list["Appointment"]] = relationship(
        foreign_keys="Appointment.dentist_id",
        back_populates="dentist",
    )
    dentist_profile: Mapped["DentistProfile"] = relationship(
        back_populates="user",
        uselist=False,
    )
    availabilities: Mapped[list["DentistAvailability"]] = relationship(
        back_populates="dentist",
        cascade="all, delete-orphan",
    )