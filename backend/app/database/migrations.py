from app.database.connection import DatabaseClient

SCHEMA_STATEMENTS = [
    """
    CREATE TABLE IF NOT EXISTS legal_branches (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        display_order INTEGER NOT NULL DEFAULT 0
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS norm_hierarchies (
        id TEXT PRIMARY KEY,
        level_order INTEGER NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS legal_norms (
        id TEXT PRIMARY KEY,
        hierarchy_id TEXT NOT NULL,
        title TEXT NOT NULL,
        short_code TEXT NOT NULL,
        official_reference TEXT NOT NULL,
        publication_year INTEGER NOT NULL,
        scope TEXT NOT NULL,
        summary TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'vigente',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        created_by TEXT,
        updated_by TEXT,
        deleted_at TEXT,
        FOREIGN KEY (hierarchy_id) REFERENCES norm_hierarchies(id)
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS legal_articles (
        id TEXT PRIMARY KEY,
        norm_id TEXT NOT NULL,
        branch_id TEXT NOT NULL,
        article_number TEXT NOT NULL,
        title TEXT NOT NULL,
        legal_text TEXT NOT NULL,
        plain_explanation TEXT NOT NULL,
        keywords TEXT NOT NULL,
        principles TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        created_by TEXT,
        updated_by TEXT,
        deleted_at TEXT,
        FOREIGN KEY (norm_id) REFERENCES legal_norms(id),
        FOREIGN KEY (branch_id) REFERENCES legal_branches(id)
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS guide_cases (
        id TEXT PRIMARY KEY,
        branch_id TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        citizen_question TEXT NOT NULL,
        plain_answer TEXT NOT NULL,
        legal_basis TEXT NOT NULL,
        recommended_steps TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT,
        FOREIGN KEY (branch_id) REFERENCES legal_branches(id)
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        summary TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS consultation_logs (
        id TEXT PRIMARY KEY,
        query_text TEXT NOT NULL,
        detected_branch_id TEXT,
        matched_articles_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (detected_branch_id) REFERENCES legal_branches(id)
    );
    """,
    "CREATE INDEX IF NOT EXISTS idx_articles_branch ON legal_articles(branch_id);",
    "CREATE INDEX IF NOT EXISTS idx_articles_norm ON legal_articles(norm_id);",
    "CREATE INDEX IF NOT EXISTS idx_norms_hierarchy ON legal_norms(hierarchy_id);",
    "CREATE INDEX IF NOT EXISTS idx_cases_branch ON guide_cases(branch_id);",
]


def run_migrations(db: DatabaseClient) -> None:
    """Ejecuta las sentencias DDL de forma idempotente."""
    for stmt in SCHEMA_STATEMENTS:
        db.execute(stmt)
