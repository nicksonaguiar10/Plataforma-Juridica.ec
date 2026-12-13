from datetime import datetime, timezone
from typing import Any, Dict, List
import uuid

from app.database.connection import DatabaseClient


class AuditRepository:
    def __init__(self, db: DatabaseClient) -> None:
        self.db = db

    def record(self, user_id: str, action: str, entity_type: str, entity_id: str, summary: str) -> None:
        now = datetime.now(timezone.utc).isoformat()
        self.db.execute(
            """
            INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, summary, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (f"aud-{uuid.uuid4().hex[:10]}", user_id, action, entity_type, entity_id, summary, now),
        )

    def list_recent(self, limit: int = 50) -> List[Dict[str, Any]]:
        return self.db.fetchall(
            """
            SELECT a.id, a.user_id, u.email AS user_email, a.action, a.entity_type,
                   a.entity_id, a.summary, a.created_at
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.user_id
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (limit,),
        )
