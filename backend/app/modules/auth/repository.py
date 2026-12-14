# Data-access repository for auth module (pure SQLAlchemy queries, no HTTP logic).
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.auth.models import UserAccount


class AuthRepository:
    def __init__(self, db: AsyncSession):
        # Store the request-scoped async SQLAlchemy session
        self.db = db

    async def get_by_email(self, email: str) -> UserAccount | None:
        """Fetch a user account by normalized lowercase email."""
        stmt = select(UserAccount).where(UserAccount.email == email.lower())
        return await self.db.scalar(stmt)

    async def get_by_id(self, user_id: str) -> UserAccount | None:
        """Fetch a user account by primary key ID."""
        stmt = select(UserAccount).where(UserAccount.id == user_id)
        return await self.db.scalar(stmt)

    async def create_user(self, full_name: str, email: str, password_hash: str, role: str = "client") -> UserAccount:
        """Insert a new user row and commit so generated defaults are populated."""
        user = UserAccount(
            full_name=full_name.strip(),
            email=email.lower(),
            password_hash=password_hash,
            role=role,
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
