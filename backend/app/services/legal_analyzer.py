import re
import unicodedata
from typing import Any, Dict, List, Optional, Tuple

from app.repositories.norm_repo import NormRepository
from app.schemas.consultations import (
    CitedArticleOut,
    ConsultationAnalysisResponse,
    RelatedCaseOut,
)

TRANSPARENCY_NOTICE = (
    "AVISO DE TRANSPARENCIA Y ACCESO GRATUITO: Esta plataforma ofrece orientación jurídica "
    "informativa, gratuita y abierta basada en normativa ecuatoriana pública. No constituye "
    "asesoría jurídica vinculante ni sustituye la defensa técnica o patrocinio de un abogado "
    "habilitado ante instancias administrativas o judiciales."
)

STOPWORDS = {
    "que", "como", "para", "con", "por", "una", "uno", "unos", "unas", "los", "las",
    "del", "al", "me", "mi", "mis", "sin", "sobre", "entre", "puede", "puedo", "tengo",
    "hacer", "esta", "este", "esto", "ese", "eso", "quiero", "saber", "si", "no", "en",
    "de", "la", "el", "y", "o", "a", "es", "son", "un",
}

SYNONYMS: Dict[str, List[str]] = {
    "sueldo": ["salario", "remuneracion", "pago", "bajar sueldo", "reduccion salarial"],
    "salario": ["sueldo", "remuneracion", "bajar sueldo"],
    "bajar": ["reduccion", "disminuir", "descuento"],
    "jefe": ["empleador", "patrono", "trabajo"],
    "empleador": ["jefe", "patrono", "trabajo"],
    "arriendo": ["alquiler", "inquilino", "desalojo", "contrato"],
    "alquiler": ["arriendo", "inquilino", "contrato"],
    "sri": ["impuesto", "iva", "renta", "ruc", "tributario", "declaracion"],
    "impuesto": ["sri", "tributario", "multa tributaria", "ruc"],
    "municipio": ["ordenanza", "patente", "licencia", "clausura", "gad", "local"],
    "empresa": ["compania", "sas", "socios", "accionistas", "sociedad"],
    "banco": ["cooperativa", "tarjeta", "interes", "prestamo", "financiero"],
    "deuda": ["cobrar", "monitorio", "factura", "pagare", "acreedor"],
    "estafa": ["engano", "fraude", "denuncia", "fiscalia", "delito"],
    "voto": ["sufragar", "cne", "elecciones", "multa electoral"],
}


def normalize_text(text: str) -> str:
    decomposed = unicodedata.normalize("NFKD", text.lower())
    no_accents = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    cleaned = re.sub(r"[^a-z0-9\s]", " ", no_accents)
    return re.sub(r"\s+", " ", cleaned).strip()


def expand_tokens(question: str) -> List[str]:
    norm = normalize_text(question)
    raw_tokens = [tok for tok in norm.split() if len(tok) >= 3 and tok not in STOPWORDS]
    expanded = set(raw_tokens)
    for tok in raw_tokens:
        for syn in SYNONYMS.get(tok, []):
            for part in syn.split():
                expanded.add(part)
    return list(expanded)


class LegalAnalyzerService:
    """Clasifica preguntas cotidianas y cruza ramas, jerarquía y artículos aplicables."""

    def __init__(self, norm_repo: NormRepository) -> None:
        self.norm_repo = norm_repo

    def analyze(self, question: str, branch_hint: Optional[str] = None) -> ConsultationAnalysisResponse:
        tokens = expand_tokens(question)
        all_articles = self.norm_repo.list_articles(limit=250)
        scored: List[Tuple[int, Dict[str, Any]]] = []

        for article in all_articles:
            score = self._score_article(article, tokens, branch_hint)
            if score > 0:
                scored.append((score, article))

        scored.sort(key=lambda item: (-item[0], item[1]["hierarchy_level"]))
        top_matches = scored[:5]

        # Si no hubo coincidencias directas, orientar con garantías constitucionales básicas
        if not top_matches:
            fallback = [a for a in all_articles if a["branch_id"] == "br-constitucional"][:2]
            top_matches = [(1, a) for a in fallback]

        primary_branch = top_matches[0][1]["branch_name"] if top_matches else "Derecho Constitucional"
        primary_branch_id = top_matches[0][1]["branch_id"] if top_matches else "br-constitucional"

        secondary_branches: List[str] = []
        hierarchies: List[str] = []
        cited_articles: List[CitedArticleOut] = []

        for score, art in top_matches:
            if art["branch_name"] != primary_branch and art["branch_name"] not in secondary_branches:
                secondary_branches.append(art["branch_name"])
            hier_label = f"Nivel {art['hierarchy_level']}: {art['hierarchy_name']}"
            if hier_label not in hierarchies:
                hierarchies.append(hier_label)
            cited_articles.append(
                CitedArticleOut(
                    id=art["id"],
                    article_number=art["article_number"],
                    title=art["title"],
                    norm_title=art["norm_title"],
                    norm_short_code=art["norm_short_code"],
                    hierarchy_name=art["hierarchy_name"],
                    hierarchy_level=art["hierarchy_level"],
                    branch_name=art["branch_name"],
                    plain_explanation=art["plain_explanation"],
                    legal_text=art["legal_text"],
                    principles=art["principles"],
                    relevance_score=score,
                )
            )

        related_cases_raw = self.norm_repo.list_guide_cases(branch_id=primary_branch_id)
        if not related_cases_raw:
            related_cases_raw = self.norm_repo.list_guide_cases()[:2]

        related_cases = [
            RelatedCaseOut(
                id=c["id"],
                title=c["title"],
                citizen_question=c["citizen_question"],
                plain_answer=c["plain_answer"],
                recommended_steps=[s.strip() for s in c["recommended_steps"].split("\n") if s.strip()],
            )
            for c in related_cases_raw[:3]
        ]

        legal_arguments = self._build_arguments(cited_articles)
        plain_summary = self._build_plain_summary(primary_branch, cited_articles)
        recommended_actions = self._build_recommended_actions(related_cases)

        self.norm_repo.log_consultation(question, primary_branch_id, len(cited_articles))

        return ConsultationAnalysisResponse(
            question=question,
            primary_branch=primary_branch,
            secondary_branches=secondary_branches,
            applicable_hierarchies=hierarchies,
            plain_summary=plain_summary,
            legal_arguments=legal_arguments,
            cited_articles=cited_articles,
            related_cases=related_cases,
            recommended_actions=recommended_actions,
            transparency_notice=TRANSPARENCY_NOTICE,
        )

    @staticmethod
    def _score_article(article: Dict[str, Any], tokens: List[str], branch_hint: Optional[str]) -> int:
        if not tokens:
            return 0
        keywords_norm = normalize_text(article["keywords"])
        title_norm = normalize_text(article["title"])
        plain_norm = normalize_text(article["plain_explanation"])
        principles_norm = normalize_text(article["principles"])

        score = 0
        for tok in tokens:
            if tok in keywords_norm:
                score += 6
            if tok in title_norm:
                score += 4
            if tok in plain_norm:
                score += 3
            if tok in principles_norm:
                score += 2

        if branch_hint and article["branch_id"] == branch_hint and score > 0:
            score += 5
        return score

    @staticmethod
    def _build_arguments(cited: List[CitedArticleOut]) -> List[str]:
        arguments: List[str] = []
        for art in cited[:4]:
            arguments.append(
                f"Con fundamento en {art.norm_title} ({art.article_number}) — {art.hierarchy_name}: "
                f"{art.plain_explanation} Principios aplicables: {art.principles}."
            )
        return arguments

    @staticmethod
    def _build_plain_summary(primary_branch: str, cited: List[CitedArticleOut]) -> str:
        if not cited:
            return (
                "Tu consulta se orienta inicialmente bajo garantías constitucionales generales. "
                "Te sugerimos explorar el catálogo normativo o acudir a un consultorio jurídico gratuito."
            )
        first = cited[0]
        return (
            f"Tu consulta se relaciona principalmente con el {primary_branch}, aplicando en primer lugar "
            f"{first.norm_title} ({first.article_number}). En términos claros: {first.plain_explanation}"
        )

    @staticmethod
    def _build_recommended_actions(cases: List[RelatedCaseOut]) -> List[str]:
        if cases and cases[0].recommended_steps:
            return cases[0].recommended_steps
        return [
            "Reúne documentos de respaldo (contratos, recibos, notificaciones o capturas con fecha).",
            "Verifica si existe un plazo administrativo o judicial corriendo desde la notificación.",
            "Si requieres patrocinio formal gratuito, acude a la Defensoría Pública o a un Consultorio Jurídico Universitario acreditado.",
        ]
