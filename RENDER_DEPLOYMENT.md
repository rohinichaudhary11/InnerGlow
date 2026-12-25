# InnerGlow production deployment

This repository uses a split deployment:

- React/Vite frontend on [Vercel](https://vercel.com/)
- FastAPI backend on [Render](https://render.com/)
- MongoDB database on [MongoDB Atlas](https://www.mongodb.com/atlas)

## Current deployment

- Frontend: [https://inner-glow-rho.vercel.app/](https://inner-glow-rho.vercel.app/)
- Backend: [https://innerglow-api.onrender.com](https://innerglow-api.onrender.com)
- Health check: [https://innerglow-api.onrender.com/healthcheck](https://innerglow-api.onrender.com/healthcheck)
- API docs: [https://innerglow-api.onrender.com/docs](https://innerglow-api.onrender.com/docs)

## Vercel frontend

Create a Vercel project from the GitHub repository with:

| Setting | Value |
| --- | --- |
| Root directory | `frontend` |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Set this environment variable for Production, Preview, and Development as needed:

```text
VITE_API_BASE_URL=https://innerglow-api.onrender.com
```

The source-controlled configuration is in [`frontend/vercel.json`](./frontend/vercel.json). Every push to `main` triggers a new Vercel deployment when the project is connected to GitHub.

## Render backend

Create a Render Web Service from the repository. The repository Dockerfile is supported; the equivalent commands are:

| Setting | Value |
| --- | --- |
| Service type | Web Service |
| Root directory | repository root |
| Build command | `pip install -r requirements.txt` |
| Start command | `python -m uvicorn src.api.main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/healthcheck` |
| Python | `3.11.11` |

Required Render environment variables:

```text
MONGODB_URI=<MongoDB Atlas connection string>
MONGODB_DB_NAME=innerglow
JWT_SECRET_KEY=<long random secret generated in Render>
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=https://inner-glow-rho.vercel.app
PYTHON_VERSION=3.11.11
```

Keep `MONGODB_URI` and `JWT_SECRET_KEY` in Render's encrypted environment settings only. Never commit them to GitHub or place them in Vercel.

## MongoDB Atlas

1. Use a dedicated database user with the minimum required permissions.
2. Add the Render service's network access as required by your Atlas security policy.
3. Use the database name `innerglow` in the connection string or `MONGODB_DB_NAME`.
4. URL-encode special characters in the database-user password.
5. Rotate the database password if the connection string is exposed.

## Verification checklist

1. Open the [health endpoint](https://innerglow-api.onrender.com/healthcheck) and confirm `status: healthy` and `database_connected: true`.
2. Open the [API docs](https://innerglow-api.onrender.com/docs).
3. Open the [Vercel application](https://inner-glow-rho.vercel.app/).
4. Confirm browser requests target `innerglow-api.onrender.com`, not `localhost:8000`.
5. Test signup, login, chat, mood logging, journal saving, and logout.

## Troubleshooting

- `database_connected: false` with `bad auth` / `authentication failed`: update the Render `MONGODB_URI` with the current Atlas database-user credentials. URL-encode special characters in the password, then redeploy or restart the Render service. The health endpoint reports this as `degraded` until the credentials are accepted.
- CORS errors: set `CORS_ORIGINS` to the exact Vercel origin and redeploy Render.
- Frontend still calls localhost: set `VITE_API_BASE_URL` in Vercel and redeploy; then hard-refresh the browser.
- Direct visits to `/signup` or `/login` require the committed `frontend/vercel.json` SPA rewrite; redeploy Vercel after pulling this change.
- Render health check fails: inspect the service logs for dependency, model-loading, or port errors. The service must bind to `0.0.0.0` and `$PORT`.
