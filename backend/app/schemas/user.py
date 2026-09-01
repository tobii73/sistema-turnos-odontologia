from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
import re

from app.models.user import UserRole


class UserBase(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=100,
    )
    email: EmailStr

    @field_validator("full_name", mode="before")
    @classmethod
    def strip_full_name(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value


class UserCreate(UserBase):
    password: str = Field(
        min_length=8,
        max_length=128,
    )

    @field_validator('password')
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError('Debe tener al menos 8 caracteres')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Debe tener al menos una mayúscula')
        if not re.search(r'[a-z]', v):
            raise ValueError('Debe tener al menos una minúscula')
        if not re.search(r'\d', v):
            raise ValueError('Debe tener al menos un número')
        return v


class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
