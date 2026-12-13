from typing import Any, Dict
from fastapi import APIRouter, Depends

from app.core.rate_limit import rate_limit_login
from app.core.security import get_current_user
from app.database.connection import get_db
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, TokenResponse, UserPublic
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=TokenResponse, dependencies=[Depends(rate_limit_login)])
def login(payload: LoginRequest) -> TokenResponse:
    service = AuthService(UserRepository(get_db()))
    return service.authenticate(payload.email, payload.password)


@router.get("/me", response_model=UserPublic)
def me(current_user: Dict[str, Any] = Depends(get_current_user)) -> UserPublic:
    return UserPublic(
        id=str(current_user["sub"]),
        full_name=str(current_user.get("full_name", "")),
        email=str(current_user.get("email", "")),
        role=str(current_user.get("role", "")),
    )
