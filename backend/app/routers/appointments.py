from fastapi import APIRouter


router = APIRouter(prefix="/appointments", tags=["appointments"])

# Los endpoints requieren autenticación para obtener el paciente u odontólogo actual.
