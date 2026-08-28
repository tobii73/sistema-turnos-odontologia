from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.appointment import AppointmentStatus


class AppointmentBase(BaseModel):
    starts_at: datetime
    reason: str = Field(
        min_length=3,
        max_length=500,
    )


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
