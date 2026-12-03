# Deployment and operations guide

For the current production setup, use [`RENDER_DEPLOYMENT.md`](./RENDER_DEPLOYMENT.md). This page covers local development and Docker operations.

## Local development

### Backend

```powershell
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements-api.txt
Copy-Item .env.example .env
python -m uvicorn src.api.main:app --reload --host 127.0.0.1 --port 8000
```

Check the API at [http://localhost:8000/healthcheck](http://localhost:8000/healthcheck) and open [http://localhost:8000/docs](http://localhost:8000/docs) for OpenAPI documentation.

### React frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:8000` in `frontend/.env`.

### Legacy Streamlit frontend

```powershell
python -m pip install -r requirements-frontend.txt
python -m streamlit run src/frontend/app.py
```

Set `API_URL=http://localhost:8000` for the legacy interface.

## Docker

The root [`Dockerfile`](./Dockerfile) runs the FastAPI backend and exposes port `8000`. Build and run it with:

```powershell
docker build -t innerglow-api .
docker run --env-file .env -p 8000:8000 innerglow-api
```

For the local API plus legacy Streamlit interface, use [`docker-compose.yml`](./docker-compose.yml):

```powershell
docker compose up --build
docker compose logs -f
docker compose down
```

## Validation

```powershell
pytest -q
cd frontend
npm run build
```

## Production operations

- Frontend: [InnerGlow on Vercel](https://inner-glow-rho.vercel.app/)
- Backend: [InnerGlow API on Render](https://innerglow-api.onrender.com)
- Health: [API health check](https://innerglow-api.onrender.com/healthcheck)
- Docs: [FastAPI Swagger UI](https://innerglow-api.onrender.com/docs)

Keep production secrets in Render/Vercel environment settings. Do not commit `.env`, database credentials, JWT secrets, or user data.
