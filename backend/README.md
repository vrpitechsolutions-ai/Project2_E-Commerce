# Aura Luxe — Modular E-Commerce Backend

Domain-modular FastAPI backend (`app/modules/*`) with `repository -> service -> router` layering and line-by-line documentation.

## Run Locally
```powershell
cd d:\Project\e-commerce\backend
& "d:\Project\backend\.venv\Scripts\uvicorn.exe" app.main:app --reload --port 8000
```

## Run Tests
```powershell
cd d:\Project\e-commerce\backend
& "d:\Project\backend\.venv\Scripts\pytest.exe" -q
```
