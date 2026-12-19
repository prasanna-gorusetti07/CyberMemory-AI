# CyberMemory AI — Outcome-Aware Cybersecurity Incident Intelligence Platform

> **Prototype Safety Boundary:** CyberMemory AI is a controlled hackathon prototype and academic software project (SRS v1.0). It is **not** a live SIEM, EDR, or production incident-response system. All seeded incidents and logs are synthetic and clearly labelled as demo data. **All remediation actions are strictly simulated and require human analyst approval.**

---

## 1. Key Capabilities

- **Outcome-Aware Memory Loop:** Incident → Evidence → Recall Prior Experiences → Evidence-vs-Hypothesis Investigation → Advisory Recommendation → Human Approval/Rejection → Simulated Action → Analyst Outcome Verification → Retain Verified Experience for Future Investigations.
- **Authoritative Relational Store (PostgreSQL + SQLAlchemy + Alembic):** 13 normalized tables with foreign keys, status/check constraints, UTC timestamps, and indexes.
- **Verified Hindsight Integration Adapter:** Uses the official `hindsight-client` Python SDK (`retain`, `recall`, `reflect`) and documented REST endpoints (`/v1/default/banks/{bank_id}/memories`, `/memories/recall`, `/reflect`). Falls back transparently to clearly labelled **Demo Local Memory** backed by PostgreSQL when unconfigured.
- **Configurable Server-Side LLM Provider:** Supports `demo`, `openai`, `anthropic`, `gemini`, `ollama`, and `openai_compatible` with prompt-injection delimiters (`<untrusted_evidence>`, `<untrusted_memory>`) and strict Pydantic JSON validation.
- **9-Module Enterprise SOC Dashboard (React + TypeScript + Vite + Tailwind + Recharts):**
  1. Overview (KPIs, trend chart, severity distribution, memory activity, live service health)
  2. Incidents (CRUD, search/filters, unique `INC-YYYY-NNNN` IDs, evidence attachment)
  3. AI Investigation (evidence-backed vs hypotheses vs unknowns, recalled memories, similarity comparison)
  4. Memory Explorer (Hindsight status, bank details, retain/recall/reflect logs, retry failed retain)
  5. Attack Patterns (explainable grouping, source incident links, verified outcome counts, confirm/dismiss)
  6. Evidence Timeline (chronological merge flagging missing timestamps honestly)
  7. Remediation (human approval gate, simulated-only action records, outcome verification & retention)
  8. Audit Logs (immutable, filterable, redacted event history)
  9. Settings (profile, safe non-secret config status, Admin user/role management)

---

## 2. Project Structure

```text
CyberMemory-AI/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
├── backend/
│   ├── alembic.ini
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/0001_initial_schema.py
│   ├── app/
│   │   ├── main.py
│   │   ├── core/          # config.py, security.py, logging_utils.py, rate_limit.py
│   │   ├── db/            # base.py, session.py, seed.py, reset_demo.py
│   │   ├── models/        # 13 SQLAlchemy ORM models
│   │   ├── schemas/       # Pydantic validation & AI output contracts
│   │   ├── services/      # hindsight_adapter, llm_service, investigation, remediation, pattern, timeline, dashboard, audit, status
│   │   └── api/           # deps.py + 12 REST route modules under /api/v1
│   └── tests/             # pytest unit & Appendix B end-to-end tests
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx, main.tsx, index.css, vite-env.d.ts
        ├── types/index.ts
        ├── lib/api.ts, lib/format.ts
        ├── context/AuthContext.tsx
        ├── components/Layout.tsx, components/ui.tsx
        └── pages/ (Login, Overview, Incidents, Investigation, MemoryExplorer, AttackPatterns, EvidenceTimeline, Remediation, AuditLogs, Settings)
```

---

## 3. Environment Setup

```powershell
Copy-Item .env.example .env
```

Generate a strong `SECRET_KEY` and update `.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

---

## 4. PostgreSQL Setup

### Option A — Docker Compose (Recommended)
```powershell
docker compose up -d postgres
```

### Option B — Existing Local PostgreSQL
Create a database and user matching `DATABASE_URL` in `.env`:
```sql
CREATE USER cybermemory WITH PASSWORD 'cybermemory_dev_password';
CREATE DATABASE cybermemory_db OWNER cybermemory;
```

---

## 5. Hindsight Configuration (Verified Official Integration)

Official documentation: https://hindsight.vectorize.io/  
Official repository: https://github.com/vectorize-io/hindsight

### Mode 1 — Demo Local Memory (Default, No External Service Needed)
```env
HINDSIGHT_MODE=demo
```
Stores retained experiences inside PostgreSQL `memory_operations` and labels every operation clearly as **Demo Local Memory (not live Hindsight)**.

### Mode 2 — Live Self-Hosted Hindsight via Docker
Set `HINDSIGHT_API_LLM_API_KEY` (and optional `HINDSIGHT_API_LLM_PROVIDER` / `HINDSIGHT_API_LLM_MODEL`) in `.env`, then run:
```powershell
docker compose --profile hindsight up -d
```
Hindsight API runs at `http://localhost:8888` (Swagger docs at `http://localhost:8888/docs`), Control Plane UI at `http://localhost:9999`.

Then configure the backend `.env`:
```env
HINDSIGHT_MODE=live
HINDSIGHT_TRANSPORT=sdk   # or "rest" to call /v1/default/banks/{bank_id}/... directly via httpx
HINDSIGHT_BASE_URL=http://localhost:8888
HINDSIGHT_BANK_ID=cybermemory-soc-incidents
```
If using `HINDSIGHT_TRANSPORT=sdk`, install the official Python client:
```powershell
pip install hindsight-client
```

### Mode 3 — Hindsight Cloud
```env
HINDSIGHT_MODE=live
HINDSIGHT_BASE_URL=https://api.hindsight.vectorize.io
HINDSIGHT_API_KEY=your-hindsight-api-key
HINDSIGHT_BANK_ID=cybermemory-soc-incidents
```

---

## 6. Running the Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive OpenAPI docs: `http://localhost:8000/docs`

### Safe Demo Data Reset (Optional)
```powershell
cd backend
python -m app.db.reset_demo --confirm-reset
```

---

## 7. Running the Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173`

### Seeded Synthetic Demo Accounts
| Role | Email | Password |
|---|---|---|
| SOC Analyst | `analyst@cybermemory.local` | `CyberAnalyst!2026` |
| Administrator | `admin@cybermemory.local` | `CyberAdmin!2026` |
| Read-Only Viewer | `viewer@cybermemory.local` | `CyberViewer!2026` |

> Change all default demo passwords before any public or shared deployment.

---

## 8. Running Tests & Type Checks

Backend tests (isolated in-memory SQLite test fixture with FK enforcement):
```powershell
cd backend
pytest -v
```

Frontend type check and production build:
```powershell
cd frontend
npm run typecheck
npm run build
```

---

## 9. Appendix B End-to-End Demo Walkthrough

1. Sign in as **SOC Analyst** (`analyst@cybermemory.local`).
2. Visit **Overview** — review live DB-computed KPIs, 14-day trend, severity chart, and service status pills.
3. Visit **Incidents** — inspect seeded `INC-2026-0001` (*Incident A*, resolved & verified successful) and `INC-2026-0002` (*Incident B*, open suspicious login). Also inspect `INC-2026-0003` to see missing-timestamp handling.
4. Click **Investigate** on `INC-2026-0002` → **Run Investigation** → confirm memory recall surfaces `INC-2026-0001` with explicit similarities/differences and separates evidence-backed findings, hypotheses, and unknowns.
5. Open **Remediation** → approve the generated recommendation (**simulated only**, zero real infra changes).
6. Click **Verify Outcome** → record outcome (`successful`, `unsuccessful`, or `inconclusive`) with notes and retain to memory.
7. Open **Memory Explorer** → verify the retain/recall/reflect operations and try a manual Recall/Reflect query.
8. Open **Audit Logs** to confirm every action is traceably logged with redacted details.
