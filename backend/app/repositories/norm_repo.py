from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from app.database.connection import DatabaseClient


class NormRepository:
    """Repositorio de ramas, jerarquías, normas, artículos y casos guía."""

    def __init__(self, db: DatabaseClient) -> None:
        self.db = db

    def list_branches(self) -> List[Dict[str, Any]]:
        return self.db.fetchall(
            """
            SELECT b.id, b.slug, b.name, b.description, b.display_order,
                   COUNT(a.id) AS articles_count
            FROM legal_branches b
            LEFT JOIN legal_articles a
              ON a.branch_id = b.id AND a.deleted_at IS NULL AND a.status = 'active'
            GROUP BY b.id, b.slug, b.name, b.description, b.display_order
            ORDER BY b.display_order ASC
            """
        )

    def list_hierarchies(self) -> List[Dict[str, Any]]:
        return self.db.fetchall(
            "SELECT id, level_order, name, description FROM norm_hierarchies ORDER BY level_order ASC"
        )

    def list_norms(self, hierarchy_id: Optional[str] = None, search: Optional[str] = None) -> List[Dict[str, Any]]:
        sql = """
            SELECT n.id, n.hierarchy_id, h.name AS hierarchy_name, h.level_order AS hierarchy_level,
                   n.title, n.short_code, n.official_reference, n.publication_year,
                   n.scope, n.summary, n.status
            FROM legal_norms n
            JOIN norm_hierarchies h ON h.id = n.hierarchy_id
            WHERE n.deleted_at IS NULL
        """
        params: List[Any] = []
        if hierarchy_id:
            sql += " AND n.hierarchy_id = ?"
            params.append(hierarchy_id)
        if search:
            like = f"%{search.strip()}%"
            sql += " AND (n.title LIKE ? OR n.short_code LIKE ? OR n.summary LIKE ?)"
            params.extend([like, like, like])
        sql += " ORDER BY h.level_order ASC, n.title ASC"
        return self.db.fetchall(sql, params)

    def list_articles(
        self,
        branch_id: Optional[str] = None,
        hierarchy_id: Optional[str] = None,
        norm_id: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        sql = """
            SELECT a.id, a.norm_id, n.title AS norm_title, n.short_code AS norm_short_code,
                   h.name AS hierarchy_name, h.level_order AS hierarchy_level,
                   a.branch_id, b.name AS branch_name, a.article_number, a.title,
                   a.legal_text, a.plain_explanation, a.keywords, a.principles,
                   a.status, a.updated_at
            FROM legal_articles a
            JOIN legal_norms n ON n.id = a.norm_id
            JOIN norm_hierarchies h ON h.id = n.hierarchy_id
            JOIN legal_branches b ON b.id = a.branch_id
            WHERE a.deleted_at IS NULL AND a.status = 'active' AND n.deleted_at IS NULL
        """
        params: List[Any] = []
        if branch_id:
            sql += " AND a.branch_id = ?"
            params.append(branch_id)
        if hierarchy_id:
            sql += " AND n.hierarchy_id = ?"
            params.append(hierarchy_id)
        if norm_id:
            sql += " AND a.norm_id = ?"
            params.append(norm_id)
        if search:
            like = f"%{search.strip()}%"
            sql += """
                AND (
                    a.title LIKE ? OR a.article_number LIKE ? OR a.plain_explanation LIKE ?
                    OR a.keywords LIKE ? OR n.title LIKE ? OR n.short_code LIKE ?
                )
            """
            params.extend([like, like, like, like, like, like])
        sql += " ORDER BY h.level_order ASC, b.display_order ASC, a.article_number ASC LIMIT ? OFFSET ?"
        params.extend([limit, offset])
        return self.db.fetchall(sql, params)

    def get_article(self, article_id: str) -> Optional[Dict[str, Any]]:
        return self.db.fetchone(
            """
            SELECT a.id, a.norm_id, n.title AS norm_title, n.short_code AS norm_short_code,
                   h.name AS hierarchy_name, h.level_order AS hierarchy_level,
                   a.branch_id, b.name AS branch_name, a.article_number, a.title,
                   a.legal_text, a.plain_explanation, a.keywords, a.principles,
                   a.status, a.updated_at
            FROM legal_articles a
            JOIN legal_norms n ON n.id = a.norm_id
            JOIN norm_hierarchies h ON h.id = n.hierarchy_id
            JOIN legal_branches b ON b.id = a.branch_id
            WHERE a.id = ? AND a.deleted_at IS NULL
            """,
            (article_id,),
        )

    def create_article(self, data: Dict[str, Any], actor_id: str) -> Dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        article_id = f"art-{uuid.uuid4().hex[:10]}"
        self.db.execute(
            """
            INSERT INTO legal_articles
            (id, norm_id, branch_id, article_number, title, legal_text, plain_explanation,
             keywords, principles, status, created_at, updated_at, created_by, updated_by, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, NULL)
            """,
            (
                article_id,
                data["norm_id"],
                data["branch_id"],
                data["article_number"],
                data["title"],
                data["legal_text"],
                data["plain_explanation"],
                data["keywords"],
                data["principles"],
                now,
                now,
                actor_id,
                actor_id,
            ),
        )
        created = self.get_article(article_id)
        assert created is not None
        return created

    def update_article(self, article_id: str, updates: Dict[str, Any], actor_id: str) -> Optional[Dict[str, Any]]:
        existing = self.get_article(article_id)
        if not existing:
            return None
        allowed = ["article_number", "title", "legal_text", "plain_explanation", "keywords", "principles"]
        set_clauses = []
        params: List[Any] = []
        for field in allowed:
            if field in updates and updates[field] is not None:
                set_clauses.append(f"{field} = ?")
                params.append(updates[field])
        if not set_clauses:
            return existing
        now = datetime.now(timezone.utc).isoformat()
        set_clauses.extend(["updated_at = ?", "updated_by = ?"])
        params.extend([now, actor_id, article_id])
        self.db.execute(
            f"UPDATE legal_articles SET {', '.join(set_clauses)} WHERE id = ? AND deleted_at IS NULL",
            params,
        )
        return self.get_article(article_id)

    def soft_delete_article(self, article_id: str, actor_id: str) -> bool:
        existing = self.get_article(article_id)
        if not existing:
            return False
        now = datetime.now(timezone.utc).isoformat()
        self.db.execute(
            "UPDATE legal_articles SET status = 'archived', deleted_at = ?, updated_at = ?, updated_by = ? WHERE id = ?",
            (now, now, actor_id, article_id),
        )
        return True

    def list_guide_cases(self, branch_id: Optional[str] = None) -> List[Dict[str, Any]]:
        sql = """
            SELECT c.id, c.branch_id, b.name AS branch_name, c.slug, c.title,
                   c.citizen_question, c.plain_answer, c.legal_basis, c.recommended_steps
            FROM guide_cases c
            JOIN legal_branches b ON b.id = c.branch_id
            WHERE c.deleted_at IS NULL AND c.status = 'active'
        """
        params: List[Any] = []
        if branch_id:
            sql += " AND c.branch_id = ?"
            params.append(branch_id)
        sql += " ORDER BY b.display_order ASC, c.title ASC"
        return self.db.fetchall(sql, params)

    def log_consultation(self, query_text: str, branch_id: Optional[str], matched_count: int) -> None:
        now = datetime.now(timezone.utc).isoformat()
        self.db.execute(
            """
            INSERT INTO consultation_logs (id, query_text, detected_branch_id, matched_articles_count, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (f"cons-{uuid.uuid4().hex[:10]}", query_text[:500], branch_id, matched_count, now),
        )
