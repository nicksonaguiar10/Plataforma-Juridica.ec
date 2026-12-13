from typing import List, Optional
from pydantic import BaseModel, Field


class BranchOut(BaseModel):
    id: str
    slug: str
    name: str
    description: str
    display_order: int
    articles_count: int = 0


class HierarchyOut(BaseModel):
    id: str
    level_order: int
    name: str
    description: str


class NormOut(BaseModel):
    id: str
    hierarchy_id: str
    hierarchy_name: Optional[str] = None
    hierarchy_level: Optional[int] = None
    title: str
    short_code: str
    official_reference: str
    publication_year: int
    scope: str
    summary: str
    status: str


class ArticleOut(BaseModel):
    id: str
    norm_id: str
    norm_title: str
    norm_short_code: str
    hierarchy_name: str
    hierarchy_level: int
    branch_id: str
    branch_name: str
    article_number: str
    title: str
    legal_text: str
    plain_explanation: str
    keywords: str
    principles: str
    status: str
    updated_at: str


class ArticleCreate(BaseModel):
    norm_id: str = Field(..., min_length=2, max_length=80)
    branch_id: str = Field(..., min_length=2, max_length=80)
    article_number: str = Field(..., min_length=2, max_length=80)
    title: str = Field(..., min_length=5, max_length=200)
    legal_text: str = Field(..., min_length=15, max_length=4000)
    plain_explanation: str = Field(..., min_length=15, max_length=2000)
    keywords: str = Field(..., min_length=3, max_length=500)
    principles: str = Field(..., min_length=3, max_length=500)


class ArticleUpdate(BaseModel):
    article_number: Optional[str] = Field(None, min_length=2, max_length=80)
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    legal_text: Optional[str] = Field(None, min_length=15, max_length=4000)
    plain_explanation: Optional[str] = Field(None, min_length=15, max_length=2000)
    keywords: Optional[str] = Field(None, min_length=3, max_length=500)
    principles: Optional[str] = Field(None, min_length=3, max_length=500)


class GuideCaseOut(BaseModel):
    id: str
    branch_id: str
    branch_name: Optional[str] = None
    slug: str
    title: str
    citizen_question: str
    plain_answer: str
    legal_basis: str
    recommended_steps: List[str]


class AuditLogOut(BaseModel):
    id: str
    user_id: str
    user_email: Optional[str] = None
    action: str
    entity_type: str
    entity_id: str
    summary: str
    created_at: str
