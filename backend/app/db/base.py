# DeclarativeBase shared by all module models so Alembic detects every table.
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass
