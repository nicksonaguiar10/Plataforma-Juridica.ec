from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración centralizada cargada desde variables de entorno."""

    APP_NAME: str = "LexLibre Ecuador API"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # Base de datos Turso / libSQL (si está vacío, usa SQLite local)
    TURSO_DATABASE_URL: str = ""
    TURSO_AUTH_TOKEN: str = ""
    LOCAL_DB_PATH: str = "./local_lexlibre.db"

    # Seguridad
    SECRET_KEY: str = "dev-only-secret-key-change-in-production-32chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    @property
    def is_turso_configured(self) -> bool:
        return bool(self.TURSO_DATABASE_URL.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
