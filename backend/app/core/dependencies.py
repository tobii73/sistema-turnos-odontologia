from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.database import get_db
from app.models import User, UserRole


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
DatabaseSession = Annotated[Session, Depends(get_db)]
AccessToken = Annotated[str, Depends(oauth2_scheme)]


def credentials_exception() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(token: AccessToken, db: DatabaseSession) -> User:
    try:
        user_id = decode_access_token(token)
    except (InvalidTokenError, ValueError):
        raise credentials_exception()

    user = db.get(User, user_id)
    if user is None:
        raise credentials_exception()
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="La cuenta está desactivada",
        )
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_patient(current_user: CurrentUser) -> User:
    if current_user.role != UserRole.PATIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requiere una cuenta de paciente",
        )
    return current_user


def require_dentist(current_user: CurrentUser) -> User:
    if current_user.role != UserRole.DENTIST:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requiere una cuenta de odontólogo",
        )
    return current_user


CurrentPatient = Annotated[User, Depends(require_patient)]
CurrentDentist = Annotated[User, Depends(require_dentist)]
