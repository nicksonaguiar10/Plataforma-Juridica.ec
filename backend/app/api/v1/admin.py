from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import require_roles
from app.database.connection import get_db
from app.repositories.audit_repo import AuditRepository
from app.repositories.norm_repo import NormRepository
from app.schemas.norms import ArticleCreate, ArticleOut, ArticleUpdate, AuditLogOut

router = APIRouter(prefix="/admin", tags=["Curaduría y Auditoría"])


@router.post("/articles", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def create_article(
    payload: ArticleCreate,
    user: Dict[str, Any] = Depends(require_roles(["curator", "admin"])),
) -> ArticleOut:
    db = get_db()
    norm_repo = NormRepository(db)
    # Validar que norma y rama existan
    norm = db.fetchone("SELECT id FROM legal_norms WHERE id = ? AND deleted_at IS NULL", (payload.norm_id,))
    if not norm:
        raise HTTPException(status_code=404, detail="La norma seleccionada no existe.")
    branch = db.fetchone("SELECT id FROM legal_branches WHERE id = ?", (payload.branch_id,))
    if not branch:
        raise HTTPException(status_code=404, detail="La rama del derecho seleccionada no existe.")

    created = norm_repo.create_article(payload.model_dump(), actor_id=str(user["sub"]))
    AuditRepository(db).record(
        user_id=str(user["sub"]),
        action="CREATE",
        entity_type="legal_article",
        entity_id=created["id"],
        summary=f"Creó {created['article_number']} ({created['title']})",
    )
    return ArticleOut(**created)


@router.patch("/articles/{article_id}", response_model=ArticleOut)
def update_article(
    article_id: str,
    payload: ArticleUpdate,
    user: Dict[str, Any] = Depends(require_roles(["curator", "admin"])),
) -> ArticleOut:
    db = get_db()
    norm_repo = NormRepository(db)
    updated = norm_repo.update_article(
        article_id,
        payload.model_dump(exclude_unset=True),
        actor_id=str(user["sub"]),
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Artículo no encontrado.")
    AuditRepository(db).record(
        user_id=str(user["sub"]),
        action="UPDATE",
        entity_type="legal_article",
        entity_id=article_id,
        summary=f"Actualizó {updated['article_number']} ({updated['title']})",
    )
    return ArticleOut(**updated)


@router.delete("/articles/{article_id}", status_code=status.HTTP_200_OK)
def archive_article(
    article_id: str,
    user: Dict[str, Any] = Depends(require_roles(["curator", "admin"])),
) -> Dict[str, str]:
    db = get_db()
    norm_repo = NormRepository(db)
    ok = norm_repo.soft_delete_article(article_id, actor_id=str(user["sub"]))
    if not ok:
        raise HTTPException(status_code=404, detail="Artículo no encontrado.")
    AuditRepository(db).record(
        user_id=str(user["sub"]),
        action="ARCHIVE",
        entity_type="legal_article",
        entity_id=article_id,
        summary=f"Archivó artículo {article_id}",
    )
    return {"message": "Artículo archivado correctamente."}


@router.get("/audit-logs", response_model=List[AuditLogOut])
def list_audit_logs(
    user: Dict[str, Any] = Depends(require_roles(["admin"])),
) -> List[AuditLogOut]:
    _ = user
    logs = AuditRepository(get_db()).list_recent(limit=50)
    return [AuditLogOut(**row) for row in logs]
