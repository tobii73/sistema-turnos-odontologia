from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth_router, appointments_router, dentists_router, users_router

app = FastAPI(
    title="Sistema de turnos odontológicos",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
