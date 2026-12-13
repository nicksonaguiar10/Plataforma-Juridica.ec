import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

from app.core.config import get_settings


class DatabaseClient:
    """Capa de acceso unificada para Turso (libSQL) y SQLite local."""

    def __init__(self) -> None:
        settings = get_settings()
        self._is_turso = settings.is_turso_configured
        self._turso_url = settings.TURSO_DATABASE_URL
        self._turso_token = settings.TURSO_AUTH_TOKEN
        self._local_path = settings.LOCAL_DB_PATH
        self._turso_client = None

        if self._is_turso:
            import libsql_client  # type: ignore

            url = self._turso_url
            if url.startswith("libsql://"):
                url = url.replace("libsql://", "https://", 1)
            self._turso_client = libsql_client.create_client_sync(
                url=url,
                auth_token=self._turso_token or None,
            )

    @property
    def backend_name(self) -> str:
        return "turso" if self._is_turso else "sqlite-local"

    def _get_sqlite_conn(self) -> sqlite3.Connection:
        db_path = Path(self._local_path)
        db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def execute(self, sql: str, params: Sequence[Any] = ()) -> int:
        if self._is_turso and self._turso_client is not None:
            result = self._turso_client.execute(sql, list(params))
            return getattr(result, "rows_affected", 0) or 0

        conn = self._get_sqlite_conn()
        try:
            cursor = conn.execute(sql, tuple(params))
            conn.commit()
            return cursor.rowcount
        finally:
            conn.close()

    def fetchall(self, sql: str, params: Sequence[Any] = ()) -> List[Dict[str, Any]]:
        if self._is_turso and self._turso_client is not None:
            result = self._turso_client.execute(sql, list(params))
            columns = list(result.columns)
            return [dict(zip(columns, row)) for row in result.rows]

        conn = self._get_sqlite_conn()
        try:
            cursor = conn.execute(sql, tuple(params))
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
        finally:
            conn.close()

    def fetchone(self, sql: str, params: Sequence[Any] = ()) -> Optional[Dict[str, Any]]:
        rows = self.fetchall(sql, params)
        return rows[0] if rows else None


_db_instance: Optional[DatabaseClient] = None


def get_db() -> DatabaseClient:
    global _db_instance
    if _db_instance is None:
        _db_instance = DatabaseClient()
    return _db_instance


def reset_db_instance() -> None:
    """Útil en pruebas unitarias para aislar bases temporales."""
    global _db_instance
    _db_instance = None
