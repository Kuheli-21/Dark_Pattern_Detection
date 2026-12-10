# Dark Pattern Detection System

An end-to-end AI-powered platform for detecting and highlighting deceptive UI/UX dark patterns across the web.

---

## Architecture Overview

1. **MongoDB Database** (`port 27017`): Stores user authentication, scan history, analytics, and flagged patterns.
2. **AI Microservice** (`port 8000`): Python / FastAPI service running DistilBERT for real-time text snippet classification.
3. **Backend API** (`port 5000`): Node.js / Express orchestrator managing authentication, rate limiting, persistence, and dispatching to the AI engine.
4. **Web Dashboard** (`port 5173`): React + Vite frontend with Three.js visuals, analytics, and scan insights.
5. **Browser Extension**: Chrome Manifest V3 extension with Shadow DOM overlays and live page DOM scraping.

---

## Quick Start (All Servers at Once)

Double-click `start-all.bat` or run in terminal:
```cmd
.\start-all.bat
```
This spawns separate console windows for the AI Service, Backend API, and Web Dashboard.

---

## Starting Services Individually

### 1. MongoDB Database
Ensure MongoDB is running locally on port `27017`:
```powershell
# If using Windows MongoDB Service:
net start MongoDB

# Or if using Docker:
docker run -d --name dark-pattern-mongo -p 27017:27017 mongo:latest
```

### 2. AI Microservice (Port 8000)
```powershell
cd ai-service
.\venv\Scripts\activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- Health Check: `http://localhost:8000/health`
- Interactive API Docs: `http://localhost:8000/docs`

### 3. Backend API (Port 5000)
```powershell
# From the project root:
pnpm dev:backend

# Or from backend folder:
cd backend
pnpm dev
```
- Health Check: `http://localhost:5000/health`

### 4. Web Dashboard (Port 5173)
```powershell
# From the project root:
pnpm dev:dashboard

# Or simply:
pnpm dev
```
- Access at: `http://localhost:5173`

---

## Browser Extension Setup

### 1. Build the Extension
```powershell
pnpm build:extension
```
This bundles the service worker, content scripts, and React popup into `extension/dist`.

### 2. Load into Chrome / Brave / Edge
1. Open Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `extension/dist` folder (`F:\Dark_Pattern\Dark_Pattern_Detection\extension\dist`).

### 3. Test Detection
Open `test-scan.html` in your browser to verify real-time dark pattern highlights and warnings!
