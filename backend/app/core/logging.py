# Centralized logging setup for API requests, database events, and payment audits.
import logging
import sys


def configure_logging(level: str = "INFO") -> logging.Logger:
    # Format includes timestamp, level, logger name, and message for CloudWatch/Docker logs
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(formatter)

    root = logging.getLogger("ecommerce")
    root.setLevel(getattr(logging, level.upper(), logging.INFO))
    # Avoid duplicate handlers if uvicorn reloads the module
    if not root.handlers:
        root.addHandler(handler)
    return root


logger = configure_logging()
