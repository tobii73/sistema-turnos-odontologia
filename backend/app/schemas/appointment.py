from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.appointment import AppointmentStatus


class AppointmentBase(BaseModel):
    starts_at: datetime
    reason: str = Field(
        min_length=3,
        max_length=500,
    )

    @field_validator("starts_at")
    @classmethod
    def validate_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("starts_at debe incluir zona horaria")
        return value


class AppointmentCreate(AppointmentBase):
    dentist_id: int = Field(gt=0)


class AppointmentResponse(AppointmentBase):
    id: int
    patient_id: int
    dentist_id: int
    ends_at: datetime
    status: AppointmentStatus
    dentist_note: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DentistNoteUpdate(BaseModel):
    dentist_note: str = Field(min_length=1, max_length=2000)
