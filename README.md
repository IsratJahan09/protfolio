# NEXORA: Israt Jahan's Interactive Portfolio

An open-world 3D learning universe and developer portfolio.
**Concept: "The Living Stack".** It is an alien civilization whose ecosystem *is* a working software system. See [`docs/CREATIVE_DIRECTION.md`](docs/CREATIVE_DIRECTION.md) for the three directions that were compared and why this one was chosen.

```
nexora/
├── frontend/   Next.js 14 · React · TypeScript · Three.js / React Three Fiber · Drei · Tailwind · Framer Motion · Zustand
├── backend/    FastAPI · SQLAlchemy 2 · Pydantic 2 · PostgreSQL (SQLite for local dev) · pytest
└── docs/       Creative direction, world map, realm identities
```

## Quick start

```bash
# Frontend
cd frontend
npm install
npm run dev                      # http://localhost:3000

# Backend (optional; the contact form falls back to mailto: without it)
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env             # then edit values
uvicorn app.main:app --reload    # http://localhost:8000/docs
pytest -q                        # 10 tests
```

Connect them with `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Editing your information

**All professional content lives in `frontend/src/data/portfolio.ts`.** Empty strings are hidden automatically, so no broken buttons appear. Things to fill in when you have them:

| Field | Where |
|---|---|
| Career goals / what you're looking for | `profile.goals` |
| Paper DOI / link | `publications[0].url` |
| Django E-commerce highlights + repo | `projects` → `django-ecommerce` |
| Live demo links | `projects[].demo` |
| Certificates | `certificates` (section appears when non-empty) |
| Show phone number | `profile.showPhone = true` |

After editing, run `npm run export:data` in `frontend/` to sync the backend's `data/portfolio.json`.
The CV served for download is `frontend/public/Israt_Jahan_Resume.pdf`. Replace that file to update it.

## Routes

| Route | What it is |
|---|---|
| `/` | Cinematic landing, then the 3D world (lazy-loaded) |
| `/recruiter` | Recruiter Mode: server-rendered, SEO-friendly portfolio page |
| `/lite` | 2D Nexora: every realm, activity and crystal without WebGL |

## Feature map

- **World:** 6 regions (Nexus Plaza hub plus 5 realms), light bridges with animated "Lumen" packets, bioluminescent flora (instanced), procedural sky, planet shader and river, bloom on high quality. There are **no external 3D assets**: everything is procedural, so there's no licensing risk and the download is small.
- **Controls:** WASD/arrows, drag to look, Shift, Space, E, M (map with fast travel), J (journal), N (NYRA), Esc (pause/settings). On mobile there's a virtual joystick, drag-to-look, and E/jump buttons.
- **Activities:** Interface Studio · Request Tracer · Consciousness Engine (a real 2→H→2 MLP trained in the browser on synthetic data) · RAG Explorer (real TF-IDF retrieval + cosine similarity + PCA map; extractive answers, *no LLM*) · Logic Challenge (3 tiers × 5) · 10 hidden Memory Crystals.
- **NYRA:** a rule-based guide that is clearly labeled as such. To connect a real LLM, call it **from the backend** (never put an API key in the frontend) and replace `nyraReply` in `src/lib/nyra.ts`.
- **Progress:** visited realms, crystals, badges and best scores are stored in localStorage. No login.
- **Accessibility:** reduced-motion toggle (auto-detected), quality toggle (auto-low on weak or touch devices), keyboard navigation, dialog focus, aria-live regions, WebGL detection with a 2D fallback.

## Backend API

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | |
| GET | `/api/profile`, `/api/skills`, `/api/achievements` | From `data/portfolio.json` (phone hidden unless `showPhone`) |
| GET | `/api/projects`, `/api/publications` | From DB, seeded from JSON on first start |
| POST | `/api/contact` | Pydantic validation, honeypot, per-IP rate limit (5/hour default) |
| GET/PATCH | `/api/admin/messages[/{id}/read]` | `Authorization: Bearer $ADMIN_TOKEN` |
| PUT/DELETE | `/api/admin/projects/{id}` | Same |

If `ADMIN_TOKEN` is empty, the admin API is disabled (503). Tokens are compared in constant time.

## Deployment

- **Frontend → Vercel:** import `frontend/` and set `NEXT_PUBLIC_API_URL`. For any static host instead, run `npm run build:static` and upload `out/`.
- **Backend → Render / Railway / Fly.io:** use the `backend/Dockerfile`. Set `DATABASE_URL` (Postgres), `ADMIN_TOKEN`, and `CORS_ORIGINS=https://your-frontend-domain`.
- The two deploy independently. The only link between them is `NEXT_PUBLIC_API_URL`.

## Known limitations

- The rate limiter is in-memory, i.e. per process. Use Redis if you run several backend instances.
- Tables are created on startup. Add Alembic before changing the schema in production.
- The 3D world needs WebGL. Devices without it are sent to `/lite`.
