# Core configuration loaded from environment variables or .env file.
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Ignore extra env vars so shared root .env files never cause startup failures
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "Aura Luxe Modular E-Commerce API"
    ENVIRONMENT: str = "development"
    # Default to local SQLite for zero-config dev; override with PostgreSQL+asyncpg in prod
    DATABASE_URL: str = "sqlite+aiosqlite:///./ecommerce_dev.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    # JWT signing settings
    JWT_SECRET_KEY: str = "change-me-in-production-64-chars"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Allowed frontend origins for CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]


# Singleton settings instance imported across core, db, and modules
settings = Settings()
