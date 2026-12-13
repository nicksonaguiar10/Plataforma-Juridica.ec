from fastapi import APIRouter
from app.database.connection import get_db

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict:
    db = get_db()
    row = db.fetchone("SELECT 1 AS ok")
    return {
        "status": "ok",
        "database": "connected" if row and row.get("ok") == 1 else "error",
        "driver": db.backend_name,
    }
