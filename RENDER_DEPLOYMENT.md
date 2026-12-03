# InnerGlow Deployment

The recommended production setup uses Vercel for the React UI and Render for the Python API. Vercel is a good fit for the static Vite build, while the existing FastAPI service keeps the DistilBERT model and long-running Python dependencies on Render.

## Vercel React frontend

Create a Vercel project from the GitHub repository and use these settings:

| Setting | Value |
| --- | --- |
| Root directory | `frontend` |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Add this environment variable in Vercel:

```text
VITE_API_BASE_URL=https://<your-backend-service>.onrender.com
```

The repository includes [`frontend/vercel.json`](./frontend/vercel.json), so the build and output settings are also captured in source control. After deployment, copy the Vercel URL into the Render API service's `CORS_ORIGINS` variable.

## Render FastAPI backend

Create a Render **Web Service** from the same repository:

| Service | Purpose | Build command | Start command |
| --- | --- | --- | --- |
| FastAPI backend | API, authentication, MongoDB access | `pip install -r requirements.txt` | `python -m uvicorn src.api.main:app --host 0.0.0.0 --port $PORT` |

## Backend variables

Configure these in the FastAPI service's **Environment** page:

```text
MONGODB_URI=<your MongoDB Atlas URI>
MONGODB_DB_NAME=mental_health_companion
JWT_SECRET_KEY=<generated secret>
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
PYTHON_VERSION=3.11.11
CORS_ORIGINS=https://<your-project>.vercel.app
```

## Legacy Streamlit deployment

The Streamlit UI remains available for compatibility. If you choose to keep it on Render instead of using Vercel, create a second Python web service:

| Service | Purpose | Build command | Start command |
| --- | --- | --- | --- |
| Streamlit frontend | Legacy user interface | `pip install -r requirements.txt` | `streamlit run src/frontend/app.py --server.address 0.0.0.0 --server.port $PORT` |

Configure this in the Streamlit service's **Environment** page:

```text
API_URL=https://<your-backend-service>.onrender.com
PYTHON_VERSION=3.11.11
```

## Verification

1. Open `https://<your-backend-service>.onrender.com/healthcheck`.
2. Open `https://<your-backend-service>.onrender.com/docs`.
3. Open the Vercel URL and confirm the INNERGLOW landing page loads.
4. Create a test account, then test login, chat, mood logging, and journal saving.
5. If using the legacy UI, open the Streamlit service URL and check that its sidebar says **API Connected**.

## Security checklist

- Do not commit `.env`, MongoDB URIs, JWT secrets, or passwords.
- Use distinct MongoDB users and databases for development and production.
- Restrict MongoDB network access and rotate credentials if a secret is exposed.
- Before public release, restrict API CORS to the frontend's production URL.
