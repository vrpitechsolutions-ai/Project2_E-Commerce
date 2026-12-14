# Database bootstrapper for Day 1 Login backend: creates user_accounts and seeds demo user.
from sqlalchemy import select

from app.core.logging import logger
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine


async def init_db() -> None:
    """Create auth tables and seed default demo account idempotently."""
    from app.modules.auth.models import UserAccount  # noqa: F401

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = await db.scalar(select(UserAccount).where(UserAccount.email == "client@auraluxe.com"))
        if not existing:
            db.add(
                UserAccount(
                    full_name="Aarav Mehta",
                    email="client@auraluxe.com",
                    password_hash=hash_password("StrongPassword123"),
                    role="admin",
                )
            )
            await db.commit()
            logger.info("Seeded default client@auraluxe.com account.")
