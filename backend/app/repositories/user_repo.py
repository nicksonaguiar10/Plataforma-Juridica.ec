from typing import Any, Dict, Optional
from app.database.connection import DatabaseClient


class UserRepository:
    def __init__(self, db: DatabaseClient) -> None:
        self.db = db

    def get_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        return self.db.fetchone(
            "SELECT id, full_name, email, password_hash, role, is_active FROM users WHERE LOWER(email) = LOWER(?)",
            (email.strip(),),
        )

    def get_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        return self.db.fetchone(
            "SELECT id, full_name, email, role, is_active FROM users WHERE id = ?",
            (user_id,),
        )
