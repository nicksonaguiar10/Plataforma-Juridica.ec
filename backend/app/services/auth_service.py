from fastapi import HTTPException, status

from app.core.config import get_settings
from app.core.security import create_access_token, verify_password
from app.repositories.user_repo import UserRepository
from app.schemas.auth import TokenResponse, UserPublic


class AuthService:
    def __init__(self, user_repo: UserRepository) -> None:
        self.user_repo = user_repo

    def authenticate(self, email: str, password: str) -> TokenResponse:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Correo o contraseña incorrectos.",
            )
        if not user["is_active"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Esta cuenta se encuentra deshabilitada.",
            )

        settings = get_settings()
        token = create_access_token(
            subject=user["id"],
            role=user["role"],
            extra={"email": user["email"], "full_name": user["full_name"]},
        )
        return TokenResponse(
            access_token=token,
            expires_in_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
            user=UserPublic(
                id=user["id"],
                full_name=user["full_name"],
                email=user["email"],
                role=user["role"],
            ),
        )
