# Unit & integration tests for the modular auth module.
import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.mark.asyncio
async def test_register_login_and_me():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Register a fresh user
        reg = await client.post(
            "/api/v1/auth/register",
            json={"full_name": "Kiran Shivu", "email": "kiran.test@auraluxe.com", "password": "Password123"},
        )
        assert reg.status_code == 201
        token = reg.json()["access_token"]

        # 2. Verify /me returns the authenticated user
        me_res = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me_res.status_code == 200
        assert me_res.json()["email"] == "kiran.test@auraluxe.com"

        # 3. Verify wrong password fails with 401
        bad = await client.post(
            "/api/v1/auth/login",
            json={"email": "kiran.test@auraluxe.com", "password": "wrong"},
        )
        assert bad.status_code == 401
