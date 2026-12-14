# Version 1 API router exposing Day 1 auth endpoints and /health.
from fastapi import APIRouter

from app.modules.auth.router import router as auth_router

v1_router = APIRouter(prefix="/v1")
v1_router.include_router(auth_router)


@v1_router.get("/health", tags=["system"])
async def health() -> dict[str, str]:
    """Liveness check used by Docker, Nginx, and AWS ECS target groups."""
    return {"status": "ok"}
