from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Read from the environment, then from backend/.env.

    DATABASE_URL and JWT_SECRET have no default: the API refuses to start without
    them, rather than run in production on a value that is public in this repository.
    """

    DATABASE_URL: str
    JWT_SECRET: str = Field(min_length=32)
    ACCESS_TOKEN_MINUTES: int = 15
    REFRESH_TOKEN_DAYS: int = 7

    # Send the refresh cookie over HTTPS only. False on http://localhost.
    COOKIE_SECURE: bool = True
    # The interactive docs list every route, so they are off unless asked for.
    API_DOCS: bool = False

    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")


settings = Settings()
