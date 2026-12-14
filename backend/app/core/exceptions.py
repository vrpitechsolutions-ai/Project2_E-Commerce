# Domain-level exceptions mapped cleanly to HTTP status codes in main.py.
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


class AppError(Exception):
    """Base application exception carrying an HTTP status code and message."""

    def __init__(self, message: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class UnauthorizedError(AppError):
    """Raised when credentials or JWT tokens are missing, expired, or invalid."""

    def __init__(self, message: str = "Invalid credentials or token."):
        super().__init__(message, status_code=status.HTTP_401_UNAUTHORIZED)


class ForbiddenError(AppError):
    """Raised when an authenticated user lacks required RBAC permissions."""

    def __init__(self, message: str = "Admin privileges required."):
        super().__init__(message, status_code=status.HTTP_403_FORBIDDEN)


class ConflictError(AppError):
    """Raised on duplicate emails, coupons, or conflicting state transitions."""

    def __init__(self, message: str = "Resource conflict."):
        super().__init__(message, status_code=status.HTTP_409_CONFLICT)


class RateLimitError(AppError):
    """Raised when a user exceeds the allowed sliding-window request rate."""

    def __init__(self, message: str = "Too many requests. Please slow down."):
        super().__init__(message, status_code=status.HTTP_429_TOO_MANY_REQUESTS)


def register_exception_handlers(app: FastAPI) -> None:
    """Attach global FastAPI handlers so services never leak raw stack traces."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})
