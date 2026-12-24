"""
app/main.py
───────────
FastAPI entry point for VISUALHUNT backend.

Responsibilities:
  - Create the FastAPI application with lifespan context
  - Register CORS middleware
  - Mount SlowAPI rate-limit state + exception handler
  - Include all v1 API routers under /api/v1
  - Health-check endpoint
"""


import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.api.v1 import chat, hunt
from app.core import clients
from app.core.config import settings
from app.core.security import limiter

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.DEBUG if settings.APP_DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("visualhunt")


# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup / shutdown logic: create the shared API clients once, and close
    them (and their connection pools) on shutdown.
    """
    logger.info("🚀 VisualHunt backend starting — env=%s", settings.APP_ENV)
    clients.open_clients()
    yield
    await clients.close_clients()
    logger.info("🛑 VisualHunt backend shutting down.")


# ── App factory ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="VisualHunt API",
    description=(
        "Production-ready async backend for the VisualHunt platform.\n\n"
        "**Core features**\n"
        "- 🔍 Visual product search via Gemini 2.0 Flash + Serper Shopping\n"
        "- 🤖 Streaming AI Product Assistant powered by Groq Llama-3.3\n"
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── State for SlowAPI ─────────────────────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Global exception handler ──────────────────────────────────────────────────
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled exception: %s", exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again later."},
    )


# ── Routers ───────────────────────────────────────────────────────────────────
API_PREFIX = "/api/v1"

app.include_router(hunt.router, prefix=API_PREFIX)
app.include_router(chat.router, prefix=API_PREFIX)


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"], summary="Health Check")
async def health_check() -> dict:
    """Returns service status. Used by Railway/Render health probes."""
    return {"status": "ok", "version": "1.0.0", "env": settings.APP_ENV}


@app.get("/", tags=["System"], summary="Root")
async def root() -> dict:
    return {"message": "Welcome to VisualHunt API. Visit /docs for the API reference."}
