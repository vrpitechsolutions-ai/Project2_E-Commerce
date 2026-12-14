# FastAPI application entrypoint with lifespan DB bootstrap, CORS, and exception handlers.
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import logger
from app.db.init_db import init_db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Run startup DB initialization and log clean shutdown."""
    logger.info("Starting %s (%s)", settings.APP_NAME, settings.ENVIRONMENT)
    await init_db()
    yield
    logger.info("Shutting down %s", settings.APP_NAME)


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

# Enable CORS so Next.js frontend (:3000) can call FastAPI (:8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register custom AppError -> JSON handlers and mount /api/v1 routes
register_exception_handlers(app)
app.include_router(api_router)
