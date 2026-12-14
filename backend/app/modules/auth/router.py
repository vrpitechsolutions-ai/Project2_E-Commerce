# Auth HTTP router: /register, /login, /sso, and /me.
from fastapi import APIRouter, Depends, status

from app.modules.auth.dependencies import get_auth_service, get_current_user
from app.modules.auth.models import UserAccount
from app.modules.auth.schemas import LoginRequest, RegisterRequest, SsoLoginRequest, TokenResponse, UserSummary
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, service: AuthService = Depends(get_auth_service)) -> TokenResponse:
    """Register a new client and issue access/refresh JWTs."""
    return await service.register(payload)


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, service: AuthService = Depends(get_auth_service)) -> TokenResponse:
    """Authenticate an existing user with email + password."""
    return await service.login(payload)


@router.post("/sso", response_model=TokenResponse)
async def sso_login(payload: SsoLoginRequest, service: AuthService = Depends(get_auth_service)) -> TokenResponse:
    """Sign in via Google or Apple ID SSO."""
    return await service.sso_login(payload)


@router.get("/me", response_model=UserSummary)
async def me(current_user: UserAccount = Depends(get_current_user)) -> UserSummary:
    """Return the currently authenticated user's profile summary."""
    return UserSummary(
        id=current_user.id,
        full_name=current_user.full_name,
        email=current_user.email,
        role=current_user.role,
    )
