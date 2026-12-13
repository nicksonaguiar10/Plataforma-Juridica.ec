import os
import tempfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.database.connection import reset_db_instance
from app.main import create_app


@pytest.fixture(scope="session")
def client() -> TestClient:
    with tempfile.TemporaryDirectory() as tmpdir:
        db_file = Path(tmpdir) / "test_lexlibre.db"
        os.environ["LOCAL_DB_PATH"] = str(db_file)
        os.environ["TURSO_DATABASE_URL"] = ""
        os.environ["TURSO_AUTH_TOKEN"] = ""
        get_settings.cache_clear()
        reset_db_instance()

        app = create_app()
        with TestClient(app) as test_client:
            yield test_client
