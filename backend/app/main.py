from fastapi import FastAPI

from app.routers import auth_router, appointments_router, dentists_router, users_router

app = FastAPI(
    title="Sistema de turnos odontológicos",
    version="0.1.0",
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(dentists_router)
app.include_router(appointments_router)


@app.get("/")
def read_root():
    return {"message": "API funcionando correctamente"}


@app.get("/health")
def health_check():
    return {"status": "ok"}
