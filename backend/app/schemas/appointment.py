from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.appointment import AppointmentStatus


class AppointmentBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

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

    @field_validator("starts_at")
    @classmethod
    def validate_slot_alignment(cls, value: datetime) -> datetime:
        if value.minute not in {0, 30} or value.second != 0 or value.microsecond != 0:
            raise ValueError(
                "starts_at debe comenzar en un intervalo de 30 minutos"
            )
        return value


class AppointmentReschedule(BaseModel):
    starts_at: datetime

    @field_validator("starts_at")
    @classmethod
    def validate_start(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("starts_at debe incluir zona horaria")
        if value.minute not in {0, 30} or value.second != 0 or value.microsecond != 0:
            raise ValueError("starts_at debe comenzar en un intervalo de 30 minutos")
        return value


class AppointmentPatientSummary(BaseModel):
    id: int
    full_name: str

    model_config = ConfigDict(from_attributes=True)


class AppointmentDentistSummary(AppointmentPatientSummary):
    specialty: str

    @model_validator(mode="before")
    @classmethod
    def include_specialty(cls, value):
        if isinstance(value, dict):
            return value
        return {
            "id": value.id,
            "full_name": value.full_name,
            "specialty": value.dentist_profile.specialty,
        }


class AppointmentResponse(AppointmentBase):
    id: int
    patient_id: int
    dentist_id: int
    patient: AppointmentPatientSummary
    dentist: AppointmentDentistSummary
    ends_at: datetime
    status: AppointmentStatus
    dentist_note: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DentistNoteUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    dentist_note: str = Field(min_length=1, max_length=2000)
