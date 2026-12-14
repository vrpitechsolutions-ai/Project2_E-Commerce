# Shared pytest fixture initializing the SQLite tables before module tests execute.
import pytest_asyncio

from app.db.init_db import init_db


@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_test_database():
    """Ensure all SQLAlchemy module tables exist before running tests."""
    await init_db()
