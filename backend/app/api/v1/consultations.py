from fastapi import APIRouter, Depends

from app.core.rate_limit import rate_limit_consultations
from app.database.connection import get_db
from app.repositories.norm_repo import NormRepository
from app.schemas.consultations import ConsultationAnalysisResponse, ConsultationRequest
from app.services.legal_analyzer import LegalAnalyzerService

router = APIRouter(prefix="/consultations", tags=["Orientación Jurídica"])


@router.post(
    "/analyze",
    response_model=ConsultationAnalysisResponse,
    dependencies=[Depends(rate_limit_consultations)],
)
def analyze_consultation(payload: ConsultationRequest) -> ConsultationAnalysisResponse:
    service = LegalAnalyzerService(NormRepository(get_db()))
    return service.analyze(question=payload.question, branch_hint=payload.branch_hint)
