# InnerGlow architecture

InnerGlow keeps its existing React experience and FastAPI service, with the
legacy Streamlit app available for local use. The deployed web client is in
`frontend/`; backend routes are composed in `src/api/main.py`.

## Request flow

```text
React (Vite, TypeScript)
  ├─ JWT-authenticated REST requests ──> FastAPI routers (`src/api/routers/`)
  │                                      ├─ Auth dependencies (`src/api/deps.py`)
  │                                      ├─ MongoDB via Motor (`src/db/`)
  │                                      └─ emotion prediction / recommendations
  └─ public landing and authentication pages

FastAPI ──> DistilBERT classifier (`src/inference/`) or safe demo fallback
        └─> MongoDB collections: users, moods, journals, chats, activities, goals
```

## Backend boundaries

- `src/api/schemas.py` defines request validation and response contracts.
- Routers own HTTP status codes, authentication requirements, and per-user
  database query scope. Persisted wellness records are always filtered by the
  authenticated user's ID.
- `src/inference/model_loader.py` loads the local Hugging Face model, performs
  batched inference, and reads labels from the model config when available.
- `src/recommendations/engine.py` provides non-clinical coping prompts; emotion
  scores are estimates and are not diagnoses.
- `src/api/services/demo_classifier.py` is the offline-safe fallback when model
  artifacts are unavailable. Production-quality emotion classification needs a
  trained model directory under `models/`.

## Local development

1. Create and activate a Python virtual environment, then install
   `requirements-api.txt`.
2. Copy `.env.example` to `.env`; configure MongoDB and a unique
   `JWT_SECRET_KEY` for authenticated flows.
3. Start FastAPI with `python -m uvicorn src.api.main:app --reload`.
4. In a second terminal, run `npm install` in `frontend/`, copy
   `frontend/.env.example` to `frontend/.env`, and run `npm run dev`.
5. Run backend tests using `python -m pytest -q`; run the frontend type-check and
   production bundle using `npm run build` from `frontend/`.

The mood dashboard shows each day's mean score from available check-ins and
leaves unlogged days empty. Streaks use local calendar days and include a streak
ending yesterday when today's check-in has not yet been made.
