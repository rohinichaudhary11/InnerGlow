# InnerGlow

> Understand Within. Glow Beyond.

InnerGlow is a full-stack emotional-wellness application for emotion-aware conversations, private journaling, mood tracking, personalized self-care guidance, and crisis-signal support. It supports reflection and everyday wellbeing; it is not a replacement for professional medical care or emergency services.

## Live links

- **Web app:** [inner-glow-rho.vercel.app](https://inner-glow-rho.vercel.app/)
- **Backend health:** [innerglow-api.onrender.com/healthcheck](https://innerglow-api.onrender.com/healthcheck)
- **Interactive API docs:** [innerglow-api.onrender.com/docs](https://innerglow-api.onrender.com/docs)
- **GitHub repository:** [rohinichaudhary11/InnerGlow](https://github.com/rohinichaudhary11/InnerGlow)

## Features

- JWT-based signup, login, and protected sessions
- Emotion-aware chat with model-backed inference and safe fallback responses
- Crisis-signal detection with supportive guidance and emergency-resource direction
- Mood logging and analytics
- Private journal entries with emotion analysis
- Personalized recommendations
- Responsive React interface with animations, theme support, and accessible UI states
- FastAPI OpenAPI documentation for backend integration

## Production architecture

```text
React + Vite + TypeScript (Vercel)
                 |
                 | HTTPS REST API
                 v
FastAPI + Uvicorn + ML services (Render)
                 |
                 v
MongoDB Atlas (users, chats, journals, moods)
```

The production frontend is the React application in [`frontend/`](./frontend/). The Streamlit application in [`src/frontend/app.py`](./src/frontend/app.py) is retained as a legacy/local interface and is not required for the deployed React experience.

## Technology stack

| Layer | Stack |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 6, Tailwind CSS 3, Framer Motion, React Router, React Hook Form, Zod, Axios, Recharts, Lucide React, React Hot Toast |
| Backend | Python 3.11, FastAPI, Uvicorn, Pydantic 2, SlowAPI |
| Authentication | JWT via python-jose, Passlib/bcrypt |
| Data | MongoDB Atlas, PyMongo, Motor async driver |
| ML/NLP | PyTorch CPU, Hugging Face Transformers, tokenizers, scikit-learn, NumPy |
| Legacy/local UI | Streamlit, Plotly, Pandas |
| Delivery | Docker, Render, Vercel, GitHub |
| Testing | pytest, TypeScript compiler, Vite production build |

## Run locally

### Backend

Requirements: Python 3.11+, Git, Node.js 18+, and a MongoDB connection for authenticated features. The API can start without MongoDB, but account-backed features need a working database.

```powershell
git clone https://github.com/rohinichaudhary11/InnerGlow.git
cd InnerGlow
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-api.txt
Copy-Item .env.example .env
python -m uvicorn src.api.main:app --reload --host 127.0.0.1 --port 8000
```

The API is available at [http://localhost:8000](http://localhost:8000), with docs at [http://localhost:8000/docs](http://localhost:8000/docs).

### React frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:8000` in `frontend/.env` for local API calls. The production fallback points to the deployed Render API, but setting the Vercel environment variable explicitly is recommended.

### Legacy Streamlit interface

```powershell
python -m pip install -r requirements-frontend.txt
python -m streamlit run src/frontend/app.py
```

## Environment variables

Never commit real credentials. Configure these in Render for the backend and Vercel for the frontend.

### Render

```text
MONGODB_URI=<MongoDB Atlas connection string>
MONGODB_DB_NAME=innerglow
JWT_SECRET_KEY=<long random secret>
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=https://inner-glow-rho.vercel.app
PYTHON_VERSION=3.11.11
```

### Vercel

```text
VITE_API_BASE_URL=https://innerglow-api.onrender.com
```

See [`.env.example`](./.env.example) for the local template.

## Testing and validation

```powershell
# Backend tests
python -m pytest -q

# Frontend type-check and production build
cd frontend
npm run build
```

Before release, verify the health endpoint reports `database_connected: true`, the Vercel site loads without localhost/CORS errors, and signup, login, chat, mood logging, journal saving, and logout work.

## Repository guide

- [`frontend/`](./frontend/) — production React/Vite UI
- [`src/api/`](./src/api/) — FastAPI application, routers, schemas, and dependencies
- [`src/api/services/`](./src/api/services/) — chat, crisis, medical, and recommendation logic
- [`src/db/`](./src/db/) — MongoDB connection management
- [`src/inference/`](./src/inference/) — model loading and inference
- [`tests/`](./tests/) — pytest coverage for API and recommendation behavior
- [`RENDER_DEPLOYMENT.md`](./RENDER_DEPLOYMENT.md) — current Vercel + Render deployment checklist
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — local, Docker, and production operations reference
- [`docs_mongodb_schema.md`](./docs_mongodb_schema.md) — MongoDB collection notes
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — request flow, service boundaries, and local architecture

## Safety and privacy

InnerGlow provides informational wellbeing support and CBT-inspired coping suggestions. It does not diagnose conditions, provide medical treatment, or replace a qualified professional. If someone may be in immediate danger, contact local emergency services or a qualified crisis service.

Do not commit `.env` files, MongoDB URIs, JWT secrets, passwords, or private journal/chat data. Use least-privilege database users and rotate credentials if they are exposed.

## License

This project is licensed under the [MIT License](./LICENSE).
