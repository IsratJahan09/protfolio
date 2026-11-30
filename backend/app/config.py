import os
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel


class Settings(BaseModel):
    database_url: str = "sqlite:///./nexora.db"
    admin_token: str = ""  # empty = admin endpoints disabled
    cors_origins: list[str] = ["http://localhost:3000"]
    contact_rate_limit: int = 5  # messages per IP per window
    contact_rate_window_s: int = 3600
    data_file: Path = Path(__file__).resolve().parent.parent / "data" / "portfolio.json"


@lru_cache
def get_settings() -> Settings:
    return Settings(
        database_url=os.getenv("DATABASE_URL", "sqlite:///./nexora.db"),
        admin_token=os.getenv("ADMIN_TOKEN", ""),
        cors_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()],
        contact_rate_limit=int(os.getenv("CONTACT_RATE_LIMIT", "5")),
        contact_rate_window_s=int(os.getenv("CONTACT_RATE_WINDOW_S", "3600")),
    )
