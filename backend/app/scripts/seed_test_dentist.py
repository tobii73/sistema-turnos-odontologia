"""Crea el odontólogo persistente usado durante el desarrollo."""

from datetime import time

from sqlalchemy import or_, select

from app.core.security import hash_password
from app.database import SessionLocal
from app.models import DentistAvailability, DentistProfile, User, UserRole


EMAIL = "odontologo.prueba@example.com"
LEGACY_EMAIL = "odontologo.prueba@clinica.local"
PASSWORD = "Dentista123!"
FULL_NAME = "Dr. Martín Álvarez"
LICENSE_NUMBER = "TEST-MN-1001"
SPECIALTY = "Odontología general"
BIOGRAPHY = "Odontólogo de prueba permanente para el entorno de desarrollo."
WORK_DAYS = range(5)
START_TIME = time(9, 0)
END_TIME = time(17, 0)


def main() -> None:
    with SessionLocal() as db:
        dentist = db.scalar(select(User).where(or_(User.email == EMAIL, User.email == LEGACY_EMAIL)))

        if dentist is None:
            dentist = User(
                full_name=FULL_NAME,
                email=EMAIL,
                password_hash=hash_password(PASSWORD),
                role=UserRole.DENTIST,
                is_active=True,
            )
            db.add(dentist)
            db.flush()
            dentist.dentist_profile = DentistProfile(
                license_number=LICENSE_NUMBER,
                specialty=SPECIALTY,
                biography=BIOGRAPHY,
            )
            action = "creado"
        else:
            if dentist.role != UserRole.DENTIST:
                raise RuntimeError(f"El email reservado {EMAIL} pertenece a un paciente")
            dentist.email = EMAIL
            dentist.full_name = FULL_NAME
            dentist.password_hash = hash_password(PASSWORD)
            dentist.is_active = True
            if dentist.dentist_profile is None:
                dentist.dentist_profile = DentistProfile(
                    license_number=LICENSE_NUMBER,
                    specialty=SPECIALTY,
                    biography=BIOGRAPHY,
                )
            else:
                dentist.dentist_profile.specialty = SPECIALTY
                dentist.dentist_profile.biography = BIOGRAPHY
            action = "actualizado"

        existing_days = set(db.scalars(
            select(DentistAvailability.day_of_week).where(
                DentistAvailability.dentist_id == dentist.id,
                DentistAvailability.start_time == START_TIME,
                DentistAvailability.end_time == END_TIME,
            )
        ))
        for day in WORK_DAYS:
            if day not in existing_days:
                dentist.availabilities.append(DentistAvailability(
                    day_of_week=day,
                    start_time=START_TIME,
                    end_time=END_TIME,
                ))

        db.commit()
        print(f"Odontólogo de prueba {action} (id={dentist.id})")
        print(f"Email: {EMAIL}")
        print(f"Contraseña: {PASSWORD}")
        print("Disponibilidad: lunes a viernes, de 09:00 a 17:00")


if __name__ == "__main__":
    main()
