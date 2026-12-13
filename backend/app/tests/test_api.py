from fastapi.testclient import TestClient


def test_health_check(client: TestClient) -> None:
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"


def test_public_branches_and_hierarchies(client: TestClient) -> None:
    branches = client.get("/api/v1/branches")
    assert branches.status_code == 200
    assert len(branches.json()) == 15

    hierarchies = client.get("/api/v1/hierarchies")
    assert hierarchies.status_code == 200
    assert len(hierarchies.json()) == 6


def test_consultation_salary_reduction_analysis(client: TestClient) -> None:
    res = client.post(
        "/api/v1/consultations/analyze",
        json={"question": "¿Puede mi empleador bajarme el sueldo a la mitad sin mi permiso?"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["primary_branch"]
    assert len(data["cited_articles"]) >= 1
    assert "ni sustituye" in data["transparency_notice"].lower()


def test_consultation_validation_error(client: TestClient) -> None:
    res = client.post("/api/v1/consultations/analyze", json={"question": "hola"})
    assert res.status_code == 422


def test_article_not_found(client: TestClient) -> None:
    res = client.get("/api/v1/articles/art-inexistente-999")
    assert res.status_code == 404


def test_rbac_create_archive_and_audit_logs(client: TestClient) -> None:
    # Sin token debe dar 401
    unauth = client.post("/api/v1/admin/articles", json={})
    assert unauth.status_code == 401

    # Login como curador
    login_cur = client.post(
        "/api/v1/auth/login",
        json={"email": "curador@lexlibre.ec", "password": "DemoCurador2026!"},
    )
    assert login_cur.status_code == 200
    cur_token = login_cur.json()["access_token"]
    cur_headers = {"Authorization": f"Bearer {cur_token}"}

    # Curador intenta ver bitácora (solo admin) -> 403
    forbidden = client.get("/api/v1/admin/audit-logs", headers=cur_headers)
    assert forbidden.status_code == 403

    # Curador crea artículo
    created = client.post(
        "/api/v1/admin/articles",
        headers=cur_headers,
        json={
            "norm_id": "norm-cre",
            "branch_id": "br-constitucional",
            "article_number": "Art. 52 DEMO",
            "title": "Derecho a bienes y servicios de calidad",
            "legal_text": "Las personas tienen derecho a disponer de bienes y servicios de óptima calidad.",
            "plain_explanation": "Puedes exigir productos y servicios sin publicidad engañosa.",
            "keywords": "consumidor, calidad, servicio, reclamo",
            "principles": "Pro consumidor",
        },
    )
    assert created.status_code == 201
    article_id = created.json()["id"]

    # Curador archiva (soft delete)
    archived = client.delete(f"/api/v1/admin/articles/{article_id}", headers=cur_headers)
    assert archived.status_code == 200

    # Ya no aparece en consulta pública
    after_delete = client.get(f"/api/v1/articles/{article_id}")
    assert after_delete.status_code == 404

    # Admin sí puede consultar bitácora
    login_adm = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@lexlibre.ec", "password": "DemoAdmin2026!"},
    )
    adm_headers = {"Authorization": f"Bearer {login_adm.json()['access_token']}"}
    logs = client.get("/api/v1/admin/audit-logs", headers=adm_headers)
    assert logs.status_code == 200
    assert len(logs.json()) >= 2
