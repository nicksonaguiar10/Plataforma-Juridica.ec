from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from app.database.connection import get_db
from app.repositories.norm_repo import NormRepository
from app.schemas.norms import ArticleOut, BranchOut, GuideCaseOut, HierarchyOut, NormOut

router = APIRouter(tags=["Consulta Pública"])


@router.get("/branches", response_model=List[BranchOut])
def list_branches() -> List[BranchOut]:
    repo = NormRepository(get_db())
    return [BranchOut(**row) for row in repo.list_branches()]


@router.get("/hierarchies", response_model=List[HierarchyOut])
def list_hierarchies() -> List[HierarchyOut]:
    repo = NormRepository(get_db())
    return [HierarchyOut(**row) for row in repo.list_hierarchies()]


@router.get("/norms", response_model=List[NormOut])
def list_norms(
    hierarchy_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None, max_length=120),
) -> List[NormOut]:
    repo = NormRepository(get_db())
    return [NormOut(**row) for row in repo.list_norms(hierarchy_id=hierarchy_id, search=search)]


@router.get("/articles", response_model=List[ArticleOut])
def list_articles(
    branch_id: Optional[str] = Query(None),
    hierarchy_id: Optional[str] = Query(None),
    norm_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None, max_length=120),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
) -> List[ArticleOut]:
    repo = NormRepository(get_db())
    return [
        ArticleOut(**row)
        for row in repo.list_articles(
            branch_id=branch_id,
            hierarchy_id=hierarchy_id,
            norm_id=norm_id,
            search=search,
            limit=limit,
            offset=offset,
        )
    ]


@router.get("/articles/{article_id}", response_model=ArticleOut)
def get_article(article_id: str) -> ArticleOut:
    repo = NormRepository(get_db())
    row = repo.get_article(article_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artículo no encontrado.")
    return ArticleOut(**row)


@router.get("/cases", response_model=List[GuideCaseOut])
def list_guide_cases(branch_id: Optional[str] = Query(None)) -> List[GuideCaseOut]:
    repo = NormRepository(get_db())
    rows = repo.list_guide_cases(branch_id=branch_id)
    return [
        GuideCaseOut(
            id=r["id"],
            branch_id=r["branch_id"],
            branch_name=r.get("branch_name"),
            slug=r["slug"],
            title=r["title"],
            citizen_question=r["citizen_question"],
            plain_answer=r["plain_answer"],
            legal_basis=r["legal_basis"],
            recommended_steps=[s.strip() for s in r["recommended_steps"].split("\n") if s.strip()],
        )
        for r in rows
    ]
