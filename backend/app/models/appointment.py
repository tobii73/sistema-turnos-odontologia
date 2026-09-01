from datetime import datetime
from enum import Enum as PythonEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class AppointmentStatus(str, PythonEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    COMPLETED = "completed"


class Appointment(Base):
    __tablename__ = "appointments"

    __table_args__ = (
        CheckConstraint(
            "ends_at = starts_at + INTERVAL '30 minutes'",
            name="appointment_duration_30_minutes",
        ),
        CheckConstraint(
            "patient_id <> dentist_id",
            name="appointment_different_users",
        ),
        Index(
            "uq_appointments_active_dentist_slot",
            "dentist_id",
            "starts_at",
            unique=True,
            postgresql_where=text("status IN ('pending', 'confirmed')"),
        ),
        Index(
            "uq_appointments_active_patient_slot",
            "patient_id",
            "starts_at",
            unique=True,
            postgresql_where=text("status IN ('pending', 'confirmed')"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    patient_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    dentist_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    starts_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        index=True,
    )

    ends_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
    )

    status: Mapped[AppointmentStatus] = mapped_column(
        Enum(
            AppointmentStatus,
            name="appointment_status",
            values_callable=lambda enum_class: [
                status.value for status in enum_class
            ],
        ),
        default=AppointmentStatus.PENDING,
        server_default=AppointmentStatus.PENDING.value,
    )

    reason: Mapped[str] = mapped_column(String(500))

    dentist_note: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    patient: Mapped["User"] = relationship(
        foreign_keys=[patient_id],
        back_populates="patient_appointments",
    )

    dentist: Mapped["User"] = relationship(
        foreign_keys=[dentist_id],
        back_populates="dentist_appointments",
    )
