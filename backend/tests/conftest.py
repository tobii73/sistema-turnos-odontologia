from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import URL, create_engine, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings
from app.database import Base, get_db
from app.main import app


@pytest.fixture(scope="session")
def integration_engine():
    test_database = settings.postgres_test_db
    if not test_database:
        pytest.skip("POSTGRES_TEST_DB no está configurada")
    if not test_database.endswith("_test"):
        pytest.fail("POSTGRES_TEST_DB debe terminar en '_test' por seguridad")

    url = URL.create(
        drivername="postgresql+psycopg",
        username=settings.postgres_user,
        password=settings.postgres_password,
        host=settings.postgres_host,
        port=settings.postgres_port,
        database=test_database,
    )
    engine = create_engine(url)
    try:
        Base.metadata.create_all(engine)
    except OperationalError:
        engine.dispose()
        pytest.skip(
            f"La base PostgreSQL {test_database!r} no existe o no es accesible"
        )
    yield engine
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def db(integration_engine) -> Generator[Session, None, None]:
    session_factory = sessionmaker(
        bind=integration_engine,
        autoflush=False,
        expire_on_commit=False,
    )
    session = session_factory()
    try:
        yield session
    finally:
        session.close()
        with integration_engine.begin() as connection:
            table_names = ", ".join(
                f'"{table.name}"' for table in reversed(Base.metadata.sorted_tables)
            )
            connection.execute(
                text(f"TRUNCATE TABLE {table_names} RESTART IDENTITY CASCADE")
            )


@pytest.fixture
def client(db: Session) -> Generator[TestClient, None, None]:
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
