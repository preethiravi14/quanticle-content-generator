# Brand Content Studio Lite

Locally hosted, single-brand social content generator aligned with [PRD](PRD/brand_content_studio_lite_prd.md): **Next.js** UI, **FastAPI** backend, **filesystem** storage, **OpenAI** for copy (optional mock mode), **Jinja2 + Playwright** for template rendering to PNG.

## Prerequisites

- Node.js 18+ (must provide `npm` on your PATH — install from [nodejs.org](https://nodejs.org) if needed; the Node bundled with some IDEs may not include `npm`)
- Python 3.11+ (tested with 3.14; `backend/requirements.txt` uses versions with prebuilt wheels for current Python)
- Chromium for Playwright (installed via `playwright install chromium` in the backend venv)

## Setup

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
playwright install chromium
```

Create `backend\.env` (optional):

```env
OPENAI_API_KEY=sk-...
FIGMA_TOKEN=
PROJECT_DATA_DIR=
```

If `OPENAI_API_KEY` is omitted, copy uses a deterministic mock.

### Frontend

```powershell
cd frontend
npm install
```

Optional `frontend\.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## Run

**Terminal 1 — API**

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — UI**

```powershell
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data layout

See PRD section 11. Brand and outputs live under `project-data/` (`brand-config`, `briefs`, `generated`).

## UI / UX source

Visual design follows the **Quanticle “Digital Ether”** glassmorphism system in `UI_UX/stitch_glassy_brand_content_studio/stitch_glassy_brand_content_studio/quanticle/DESIGN.md` and the HTML exports in that folder (`brand_setup`, `content_brief`, `preview_edit`, `export_history`). Store your Figma guidelines URL in the app; deep Figma parsing is optional — the MVP saves the link and uses manual brand fields (colors, logo, tone).

## Docker (API only)

Headless Chromium is preinstalled in the Playwright base image.

```powershell
docker compose up --build
```

API: [http://127.0.0.1:8000](http://127.0.0.1:8000). Run the Next.js app on the host (`npm run dev` in `frontend`) with `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`. The `./project-data` folder is mounted at `/data` in the container.
