# LexLibre Ecuador — Plataforma Web Jurídica Pública y Gratuita

Plataforma web de orientación jurídica ciudadana y consulta normativa del ordenamiento jurídico ecuatoriano. Permite a personas sin formación legal previa ingresar dudas cotidianas en lenguaje natural, identificar la rama del derecho y la jerarquía normativa aplicable (Art. 425 CRE), y consultar artículos y casos guía de forma pública y gratuita.

> **Aviso de transparencia:** Esta aplicación brinda orientación jurídica informativa gratuita. No sustituye el patrocinio ni la defensa técnica de un abogado ante instancias administrativas o judiciales.

---

## Arquitectura

```mermaid
flowchart LR
    U["Ciudadano / Curador"] --> R["Frontend React + Vite + TypeScript + Tailwind"]
    R -->|"HTTPS / JSON (VITE_API_URL)"| F["Backend FastAPI + Pydantic + RBAC"]
    F --> S["Motor de Cruce Jurídico + Auth"]
    S --> REP["Repositorios SQL"]
    REP -->|"libsql-client"| T["Turso (libSQL) / SQLite local"]
```

## Stack Tecnológico

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Sonner, Lucide Icons, Vitest + Testing Library.
- **Backend:** Python, FastAPI, Pydantic v2, python-jose (JWT), PBKDF2-HMAC-SHA256, pytest.
- **Base de datos:** Turso (`libsql-client`) en producción / SQLite local automático en desarrollo sin configuración externa.
- **Despliegue:** Render (`render.yaml`).

---

## Requisitos Previos

- **Python 3.11+**
- **Node.js 20+** y **npm**
- **Git** (opcional para control de versiones)
- Cuenta gratuita en **Turso** y **Render** (solo para despliegue en producción)

---

## Ejecución Local (Visual Studio Code)

### 1. Clonar o abrir el proyecto
Abre la carpeta raíz del proyecto en **Visual Studio Code**.

### 2. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy ..\.env.example .env
uvicorn app.main:app --reload --port 8000
```

- API local: `http://localhost:8000`
- Health check: `http://localhost:8000/health`
- Documentación interactiva (Swagger/OpenAPI): `http://localhost:8000/docs`

> **Nota sobre base de datos local:** Si dejas `TURSO_DATABASE_URL` vacío en `.env`, el backend crea automáticamente `./local_lexlibre.db`, ejecuta las migraciones y carga el dataset **DEMO** inicial (15 ramas, 6 jerarquías, normas, artículos, casos guía y usuarios DEMO).

### 3. Frontend (React + Vite)

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

- Frontend local: `http://localhost:5173`

---

## Variables de Entorno

Consulta [`.env.example`](.env.example). Nunca subas archivos `.env` a Git.

| Variable | Ubicación | Descripción |
| :--- | :--- | :--- |
| `TURSO_DATABASE_URL` | Backend | URL `libsql://...` o `https://...` de tu base Turso |
| `TURSO_AUTH_TOKEN` | Backend | Token de autenticación de Turso (nunca exponer al frontend) |
| `SECRET_KEY` | Backend | Clave secreta para firmar JWT |
| `ALLOWED_ORIGINS` | Backend | Orígenes CORS permitidos separados por coma |
| `VITE_API_URL` | Frontend | URL base de la API (ej. `http://localhost:8000/api/v1`) |

---

## Pruebas Automatizadas

### Backend (`pytest`)
```powershell
cd backend
.venv\Scripts\Activate.ps1
pytest
```

### Frontend (`vitest` y chequeo de tipos)
```powershell
cd frontend
npm run lint
npm test
npm run build
```

---

## Credenciales DEMO para Curaduría

Disponibles únicamente para pruebas académicas/locales en `/curaduria`:
- **Curador:** `curador@lexlibre.ec` / `DemoCurador2026!`
- **Administrador:** `admin@lexlibre.ec` / `DemoAdmin2026!`

---

## Despliegue en Turso + Render

1. **Crear base en Turso:**
   ```bash
   turso db create lexlibre-ecuador
   turso db show lexlibre-ecuador --url
   turso db tokens create lexlibre-ecuador
   ```
2. **Subir a GitHub** con commits claros (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
3. **Conectar en Render** usando `render.yaml` (Blueprint) y cargar `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ALLOWED_ORIGINS` y `VITE_API_URL`.
