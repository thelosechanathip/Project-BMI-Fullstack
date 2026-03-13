from pydantic_settings import BaseSettings
from functools import lru_cache
import json


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Health Service Recording System"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Security
    SECRET_KEY: str = "change-me-in-production-at-least-32-characters"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Database
    DATABASE_URL: str = "mysql+aiomysql://root:password@localhost:3306/health_service_db"

    # CORS
    ALLOWED_ORIGINS: str = '["http://localhost:3000"]'

    def get_allowed_origins(self) -> list[str]:
        try:
            return json.loads(self.ALLOWED_ORIGINS)
        except Exception:
            return ["http://localhost:3000"]

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore"   # ⭐ เพิ่มบรรทัดนี้
    }


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()