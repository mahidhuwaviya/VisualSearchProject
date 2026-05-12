"""
app/core/config.py
──────────────────
Single source of truth for all environment variables and external API endpoints.
Import `settings` from this module anywhere in the app.
"""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Pydantic-Settings model: automatically reads from environment variables
    or a .env file (in local/dev) and validates types at startup.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── App ─────────────────────────────────────────────────────────────────
    APP_ENV: str = "development"
    APP_DEBUG: bool = True
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    # ── Gemini ───────────────────────────────────────────────────────────────
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-2.0-flash"          # free tier: 15 RPM, 1M TPD
    API_CALL_RETRIES: int = 3                       # Number of API retries for external services


    # ── Groq ─────────────────────────────────────────────────────────────────
    GROQ_API_KEY: str
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # ── Serper ───────────────────────────────────────────────────────────────
    SERPER_API_KEY: str

    # ── Dev / Testing ────────────────────────────────────────────────────────
    pass



    @property
    def allowed_origins_list(self) -> list[str]:
        """Parse comma-separated ALLOWED_ORIGINS into a list."""
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Returns a cached singleton Settings instance.
    Use this via FastAPI's DI: `Depends(get_settings)`.
    """
    return Settings()


# Module-level convenience alias
settings: Settings = get_settings()
