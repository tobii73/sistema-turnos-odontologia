from datetime import time
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    SmallInteger,
    Time,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class DentistAvailability(Base):
    __tablename__ = "dentist_availabilities"

    __table_args__ = (
        CheckConstraint(
            "day_of_week BETWEEN 0 AND 6",
            name="valid_day_of_week",
        ),
        CheckConstraint(
            "start_time < end_time",
            name="availability_valid_time_range",
        ),
        UniqueConstraint(
            "dentist_id",
            "day_of_week",
            "start_time",
            "end_time",
            name="unique_dentist_availability",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    dentist_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )

    day_of_week: Mapped[int] = mapped_column(
        SmallInteger,
    )

    start_time: Mapped[time] = mapped_column(
        Time,
    )

    end_time: Mapped[time] = mapped_column(
        Time,
    )

    dentist: Mapped["User"] = relationship(
        back_populates="availabilities",
    )