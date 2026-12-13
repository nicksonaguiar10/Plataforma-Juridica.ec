from typing import List, Optional
from pydantic import BaseModel, Field


class ConsultationRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=8,
        max_length=1200,
        description="Pregunta o situación jurídica cotidiana en lenguaje natural.",
    )
    branch_hint: Optional[str] = Field(
        None,
        max_length=80,
        description="Rama opcional si el ciudadano desea acotar su consulta.",
    )


class CitedArticleOut(BaseModel):
    id: str
    article_number: str
    title: str
    norm_title: str
    norm_short_code: str
    hierarchy_name: str
    hierarchy_level: int
    branch_name: str
    plain_explanation: str
    legal_text: str
    principles: str
    relevance_score: int


class RelatedCaseOut(BaseModel):
    id: str
    title: str
    citizen_question: str
    plain_answer: str
    recommended_steps: List[str]


class ConsultationAnalysisResponse(BaseModel):
    question: str
    primary_branch: str
    secondary_branches: List[str]
    applicable_hierarchies: List[str]
    plain_summary: str
    legal_arguments: List[str]
    cited_articles: List[CitedArticleOut]
    related_cases: List[RelatedCaseOut]
    recommended_actions: List[str]
    transparency_notice: str
