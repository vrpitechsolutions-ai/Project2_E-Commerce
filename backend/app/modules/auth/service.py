# Auth business logic: registration, bcrypt login, and Google/Apple SSO.
from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)
from app.modules.auth.models import UserAccount
from app.modules.auth.repository import AuthRepository
from app.modules.auth.schemas import LoginRequest, RegisterRequest, SsoLoginRequest, TokenResponse


class AuthService:
    def __init__(self, repo: AuthRepository):
        self.repo = repo

    def _build_tokens(self, user: UserAccount) -> TokenResponse:
        """Generate paired access and refresh JWT tokens for an authenticated user."""
        return TokenResponse(
            access_token=create_access_token(subject=user.id, role=user.role),
            refresh_token=create_refresh_token(subject=user.id),
        )

    async def register(self, payload: RegisterRequest) -> TokenResponse:
        """Create a new client account after verifying email uniqueness."""
        if await self.repo.get_by_email(payload.email):
            raise ConflictError("Email is already registered.")
        user = await self.repo.create_user(
            full_name=payload.full_name,
            email=payload.email,
            password_hash=hash_password(payload.password),
        )
        return self._build_tokens(user)

    async def login(self, payload: LoginRequest) -> TokenResponse:
        """Authenticate via email + password and return signed JWT tokens."""
        user = await self.repo.get_by_email(payload.email)
        # Return identical error whether email is missing or password fails (anti-enumeration)
        if not user or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedError("Invalid email or password.")
        return self._build_tokens(user)

    async def sso_login(self, payload: SsoLoginRequest) -> TokenResponse:
        """Sign in or auto-provision an account via Google/Apple SSO."""
        user = await self.repo.get_by_email(payload.email)
        if not user:
            user = await self.repo.create_user(
                full_name=payload.full_name,
                email=payload.email,
                password_hash=hash_password(f"sso-{payload.provider}-managed"),
            )
        return self._build_tokens(user)
