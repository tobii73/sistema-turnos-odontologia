from pydantic import BaseModel, ConfigDict, Field


class DentistProfileBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    license_number: str = Field(min_length=3, max_length=50)
    specialty: str = Field(min_length=2, max_length=100)
    biography: str | None = Field(default=None, max_length=2000)


class DentistProfileCreate(DentistProfileBase):
    pass


class DentistProfileUpdate(BaseModel):
    specialty: str | None = Field(default=None, min_length=2, max_length=100)
    biography: str | None = Field(default=None, max_length=2000)


class DentistProfileResponse(DentistProfileBase):
    user_id: int

    model_config = ConfigDict(from_attributes=True)


class DentistPublicResponse(BaseModel):
    id: int
    full_name: str
    specialty: str
    biography: str | None
