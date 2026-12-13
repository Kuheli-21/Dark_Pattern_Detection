@echo off
TITLE Dark Pattern Detection - Server Launcher
echo ========================================================
echo   Starting Dark Pattern Detection Servers
echo ========================================================

echo [1/3] Launching AI Service (FastAPI on Port 8000)...
start "AI Service (FastAPI :8000)" cmd /k "cd /d %~dp0ai-service && .\venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo [2/3] Launching Backend API (Express on Port 5000)...
start "Backend API (Express :5000)" cmd /k "cd /d %~dp0backend && pnpm dev"

echo [3/3] Launching Web Dashboard (Vite on Port 5173)...
start "Dashboard UI (Vite :5173)" cmd /k "cd /d %~dp0dashboard && pnpm dev"

echo.
echo ========================================================
echo All servers have been launched in separate windows!
echo - AI Microservice: http://localhost:8000/docs
echo - Backend API:     http://localhost:5000/health
echo - Web Dashboard:   http://localhost:5173
echo.
echo Ensure MongoDB is running locally on port 27017.
echo ========================================================
pause
