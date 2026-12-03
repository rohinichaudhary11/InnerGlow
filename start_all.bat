@echo off
echo ========================================
echo INNERGLOW - Starting Services
echo ========================================
echo.

cd /d "%~dp0"

echo Starting API Server in new window...
start "INNERGLOW API" cmd /k "cd /d %~dp0 && call .\venv\Scripts\activate && python -m uvicorn src.api.main:app --host 0.0.0.0 --port 8000"

echo Waiting for API to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend in new window...
start "INNERGLOW Frontend" cmd /k "cd /d %~dp0 && call .\venv\Scripts\activate && streamlit run src/frontend/app.py"

echo.
echo ========================================
echo Services Started!
echo ========================================
echo.
echo API Server: http://localhost:8000
echo API Docs:   http://localhost:8000/docs
echo Frontend:   http://localhost:8501
echo.
echo Both services are running in separate windows.
echo Close those windows to stop the services.
echo.
pause







