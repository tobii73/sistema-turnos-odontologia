# Sistema de turnos odontológicos

API REST para una clínica con varios odontólogos. Los pacientes podrán elegir
un profesional y solicitar turnos de 30 minutos según su disponibilidad.

## Backend

- Python 3.14
- FastAPI
- SQLAlchemy
- PostgreSQL
- Alembic

## Ejecución local

1. Crear y activar un entorno virtual dentro de `backend`.
2. Instalar las dependencias con `pip install -r requirements.txt`.
3. Copiar `backend/.env.example` como `backend/.env` y completar los datos.
4. Aplicar migraciones con `alembic upgrade head` desde `backend`.
5. Ejecutar `uvicorn app.main:app --reload` desde `backend`.

La documentación interactiva estará disponible en `http://127.0.0.1:8000/docs`.
