# Multi-stage minimal Python image for FastAPI production deployment.
FROM python:3.12-slim

# Prevent Python from writing .pyc files and buffer stdout/stderr for Docker logs
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Copy packaging metadata and install dependencies
COPY pyproject.toml ./
RUN pip install --no-cache-dir .

# Copy application source and Alembic migrations
COPY app ./app
COPY migrations ./migrations
COPY alembic.ini ./

EXPOSE 8000

# Launch Uvicorn ASGI server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
