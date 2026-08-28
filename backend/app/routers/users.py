from fastapi import APIRouter


router = APIRouter(prefix="/users", tags=["users"])

# El registro se agregará junto con hashing de contraseñas y autenticación.
