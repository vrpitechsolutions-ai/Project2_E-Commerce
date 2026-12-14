# Pydantic request and response contracts for the auth module.
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SsoLoginRequest(BaseModel):
    provider: str  # "google" or "apple"
    email: EmailStr
    full_name: str = "Sovereign Patron"


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserSummary(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    role: str
