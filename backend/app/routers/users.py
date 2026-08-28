from fastapi import APIRouter

from app.core.dependencies import CurrentUser
from app.schemas import UserResponse


router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserResponse)
def get_my_user(current_user: CurrentUser):
    return current_user
