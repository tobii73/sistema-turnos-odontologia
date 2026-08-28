from app.routers.auth import router as auth_router
from app.routers.appointments import router as appointments_router
from app.routers.dentists import router as dentists_router
from app.routers.users import router as users_router

__all__ = [
    "auth_router",
    "appointments_router",
    "dentists_router",
    "users_router",
]
