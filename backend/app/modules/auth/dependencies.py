# FastAPI dependencies for extracting the current authenticated user and enforcing RBAC.
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_token
from app.db.session import get_db
from app.modules.auth.models import UserAccount
from app.modules.auth.repository import AuthRepository
from app.modules.auth.service import AuthService

# Extract Bearer <token> from the Authorization header automatically
bearer_scheme = HTTPBearer(auto_error=False)


def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    """Wire AuthRepository -> AuthService for each request."""
    return AuthService(AuthRepository(db))


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> UserAccount:
    """Validate Bearer JWT and load the corresponding active UserAccount."""
    if not credentials:
        raise UnauthorizedError("Missing Bearer token.")
    claims = decode_token(credentials.credentials)
    user = await AuthRepository(db).get_by_id(claims.get("sub", ""))
    if not user or not user.is_active:
        raise UnauthorizedError("User account not found or inactive.")
    return user


async def require_admin(current_user: UserAccount = Depends(get_current_user)) -> UserAccount:
    """Block non-admin users from administrative routes with HTTP 403."""
    if current_user.role != "admin":
        raise ForbiddenError("Admin role required.")
    return current_user
