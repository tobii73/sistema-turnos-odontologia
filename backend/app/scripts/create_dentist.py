from getpass import getpass

from sqlalchemy import select

from app.core.security import hash_password
from app.database import SessionLocal
from app.models import DentistProfile, User, UserRole


def main() -> None:
    full_name = input("Nombre completo: ").strip()
    email = input("Email: ").strip().lower()
    password = getpass("Contraseña temporal: ")
    license_number = input("Matrícula: ").strip()
    specialty = input("Especialidad: ").strip()

    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == email)) is not None:
            raise ValueError("Ya existe un usuario con ese email")

        dentist = User(
            full_name=full_name,
            email=email,
            password_hash=hash_password(password),
            role=UserRole.DENTIST,
        )
        dentist.dentist_profile = DentistProfile(
            license_number=license_number,
            specialty=specialty,
        )
        db.add(dentist)
        db.commit()
        db.refresh(dentist)

        print(f"Odontólogo creado con id {dentist.id}")


if __name__ == "__main__":
    main()
