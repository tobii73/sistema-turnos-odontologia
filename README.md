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

## Flujo principal

1. El paciente se registra e inicia sesión.
2. Consulta los odontólogos y sus horarios libres para una fecha.
3. Solicita un turno de 30 minutos, que queda pendiente.
4. El odontólogo confirma o rechaza la solicitud.
5. Un turno confirmado puede completarse o cancelarse.

Los horarios libres se consultan con
`GET /dentists/{dentist_id}/available-slots?target_date=AAAA-MM-DD`.

El login devuelve un access token de corta duración y un refresh token. Cuando
vence el primero, `POST /auth/refresh` permite obtener un par nuevo enviando el
refresh token en el cuerpo de la solicitud. Los turnos incluyen resúmenes del
paciente y del odontólogo para que el frontend pueda mostrar sus nombres y la
especialidad sin exponer un listado público de pacientes.

Durante el desarrollo, CORS permite solicitudes desde Vite en
`http://localhost:5173` y `http://127.0.0.1:5173`. La variable `CORS_ORIGINS`
permite reemplazar esa lista mediante un arreglo JSON cuando cambie el dominio
del frontend.

## Odontólogo para desarrollo

Para crear o restaurar el odontólogo persistente usado en pruebas manuales,
ejecutar desde `backend`:

```powershell
.\.venv\Scripts\python.exe -m app.scripts.seed_test_dentist
```

El script es idempotente e incorpora disponibilidad de lunes a viernes de
09:00 a 17:00. Las credenciales se muestran al finalizar su ejecución.

## Pruebas automatizadas

1. Instalar las dependencias de desarrollo con
   `pip install -r requirements-dev.txt` desde `backend`.
2. Desde SQL Shell, conectado con el usuario administrador `postgres`, crear una
   base exclusiva con `CREATE DATABASE turnos_odontologia_test OWNER turnos_app;`.
3. Agregar `POSTGRES_TEST_DB=turnos_odontologia_test` al archivo `backend/.env`.
4. Ejecutar `pytest` desde `backend`.

GitHub Actions ejecuta la suite completa automáticamente en cada `push` y pull
request usando una instancia temporal de PostgreSQL.

Las pruebas unitarias funcionan sin una base adicional. Las pruebas de integración
se omiten si `POSTGRES_TEST_DB` no está configurada y se detienen si su nombre no
termina en `_test`, para proteger la base utilizada durante el desarrollo.
