from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class DentistProfile(Base):
    __tablename__ = "dentist_profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )

    license_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
    )

    specialty: Mapped[str] = mapped_column(
        String(100),
    )

    biography: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    user: Mapped["User"] = relationship(
        back_populates="dentist_profile",
    )