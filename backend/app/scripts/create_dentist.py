from getpass import getpass

from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.security import hash_password
from app.database import SessionLocal
from app.models import DentistProfile, User, UserRole
from app.schemas import DentistProfileCreate, UserCreate


def main() -> None:
    try:
        user_data = UserCreate(
            full_name=input("Nombre completo: "),
            email=input("Email: "),
            password=getpass("Contraseña temporal: "),
        )
        profile_data = DentistProfileCreate(
            license_number=input("Matrícula: "),
            specialty=input("Especialidad: "),
        )
    except ValidationError as error:
        print("No se pudo crear el odontólogo. Revisá los datos ingresados:")
        for validation_error in error.errors():
            field = ".".join(str(part) for part in validation_error["loc"])
            print(f"- {field}: {validation_error['msg']}")
        return

    email = str(user_data.email).lower()

    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == email)) is not None:
            print("No se pudo crear el odontólogo: el email ya existe")
            return

        dentist = User(
            full_name=user_data.full_name,
            email=email,
            password_hash=hash_password(user_data.password),
            role=UserRole.DENTIST,
        )
        dentist.dentist_profile = DentistProfile(
            license_number=profile_data.license_number,
            specialty=profile_data.specialty,
        )
        db.add(dentist)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            print("No se pudo crear el odontólogo: el email o la matrícula ya existen")
            return
        db.refresh(dentist)

        print(f"Odontólogo creado con id {dentist.id}")


if __name__ == "__main__":
    main()
