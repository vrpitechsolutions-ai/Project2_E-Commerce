# Async SQLAlchemy engine and per-request database session dependency.
from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings

# Create async engine (PostgreSQL+asyncpg in prod, SQLite+aiosqlite in local dev)
engine = create_async_engine(settings.DATABASE_URL, echo=False, future=True)

# Session factory with expire_on_commit=False so returned ORM objects stay readable after commit
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async DB session per HTTP request and close it cleanly afterward."""
    async with AsyncSessionLocal() as session:
        yield session
