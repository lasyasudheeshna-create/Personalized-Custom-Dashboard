# BuildIQ – Personalized Smart Building Intelligence Management System (BIMS)

BuildIQ Personalized Custom Dashboard is a standalone web application providing an interactive 2D smart building intelligence dashboard. It allows users to personalize monitored zones, customize KPI cards, inspect real-time sensor telemetry, and interact directly with building actuators (HVAC, lighting, and ventilation) through interactive 2D SVG floor plans.

---

## 🏛️ Technology Stack

- **Frontend:** React 18 + Vite
- **Backend:** Python FastAPI + Uvicorn
- **Styling:** Tailwind CSS (Dark Mode optimized)
- **Icons:** Lucide React
- **API Communication:** Axios (with request/response interceptors & centralized error handling)
- **2D Visualization:** Responsive, coordinate-driven Interactive SVG
- **Communication Protocol:** REST APIs with CORS policy configured

---

## 📁 Project Architecture & Directory Structure

```text
buildiq-custom-dashboard/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Header.jsx              # Brand, floor quick switcher, FastAPI live status badge
│   │   │   │   ├── Sidebar.jsx             # Navigation bar and quick building telemetry summary
│   │   │   │   ├── Card.jsx                # Reusable glassmorphic UI card container
│   │   │   │   ├── Badge.jsx               # Status & indicator badges
│   │   │   │   └── StatusIndicator.jsx     # Pulsing online/offline status dot
│   │   │   ├── visualization/
│   │   │   │   ├── FloorPlan2D.jsx         # 2D SVG interactive smart building floorplan
│   │   │   │   └── ZoneDetailModal.jsx     # Zone inspector & actuator control modal
│   │   │   └── dashboard/
│   │   │       ├── MetricCard.jsx          # Reusable KPI metric card
│   │   │       ├── QuickControls.jsx       # Pinned favorite zones quick access panel
│   │   │       └── CustomizerDrawer.jsx    # Personalized dashboard configuration drawer
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx           # Main personalized dashboard
│   │   │   ├── FloorPlanPage.jsx           # Dedicated 2D floorplan viewer
│   │   │   └── SettingsPage.jsx            # REST API connectivity & CORS inspector
│   │   ├── services/
│   │   │   ├── api.js                      # Axios instance with baseURL & interceptors
│   │   │   ├── buildingService.js          # REST client for building endpoints
│   │   │   └── preferenceService.js        # REST client for user personalized preferences
│   │   ├── hooks/
│   │   │   ├── useBuildingData.js          # Hook for building telemetry & actuator mutations
│   │   │   └── useCustomization.js         # Hook for managing user dashboard personalization
│   │   ├── styles/
│   │   │   └── index.css                   # Tailwind CSS directives & theme styles
│   │   ├── App.jsx                         # Main application layout & state orchestration
│   │   └── main.jsx                        # React entry point
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                         # FastAPI initialization, CORS middleware & router
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── health.py                   # GET /api/health
│   │   │   ├── building.py                 # GET summary, floors, zones & POST device controls
│   │   │   └── preferences.py              # GET/PUT personalized dashboard layout settings
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── building.py                 # Floor and Zone domain models
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── building.py                 # Pydantic validation schemas
│   │   │   └── preferences.py              # Pydantic schema for user preferences
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── building_service.py         # Business logic & 2D layout coordinates
│   │       └── preference_service.py       # User personalization management
│   ├── requirements.txt
│   └── run.py                              # Convenient Uvicorn server launcher
│
├── .gitignore
└── README.md
```

---

## 🚀 Step-by-Step Instructions to Run

### 1. Prerequisites
- **Node.js** (v18 or higher recommended; v24 installed)
- **Python** (v3.10 or higher; v3.14 installed)

---

### 2. Backend Setup & Run (FastAPI)

1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```

2. Activate the existing virtual environment:
   - **Windows (Command Prompt / PowerShell):**
     ```powershell
     .\venv\Scripts\activate
     ```
   *(Note: The virtual environment `backend/venv` is already created with all dependencies installed.)*

3. If you ever need to reinstall dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the FastAPI development server:
   ```bash
   python run.py
   ```
   *Or using uvicorn directly:*
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

5. Access the backend:
   - **API Base:** `http://localhost:8000`
   - **Swagger Interactive Docs:** `http://localhost:8000/docs`
   - **Health Check Endpoint:** `http://localhost:8000/api/health`

---

### 3. Frontend Setup & Run (React + Vite)

1. Open another terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. If needed, install dependencies (already installed during setup):
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```text
   http://localhost:5173
   ```

---

## 🔌 API & CORS Communication

### Axios Client Configuration (`frontend/src/services/api.js`)
- Configured with `baseURL: http://localhost:8000/api` (via `.env` `VITE_API_BASE_URL`).
- Request and response interceptors for uniform error handling.

### CORS Policy (`backend/app/main.py`)
Configured using FastAPI `CORSMiddleware`:
```python
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "*",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 📡 Available REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check, version & uptime probe |
| `GET` | `/api/building/summary` | Aggregated building metrics (power, temp, occupancy, IAQ) |
| `GET` | `/api/building/floors` | List of all monitored building floors |
| `GET` | `/api/building/floors/{id}` | Floor 2D SVG coordinates and zone sensor data |
| `POST` | `/api/building/zones/{id}/control` | Actuator device control (`hvac`, `lighting`, `ventilation`) |
| `GET` | `/api/preferences` | Retrieve user personalized dashboard settings |
| `PUT` | `/api/preferences` | Save customized dashboard layout & pinned metrics |
| `POST` | `/api/preferences/reset` | Reset dashboard customization to default |
| `GET` | `/docs` | OpenAPI / Swagger interactive documentation |

---

## 🎨 Personalization & 2D Visualization Highlights

1. **Customizable Dashboard:**
   - Click **Customize Dashboard** in the header to open the personalization drawer.
   - Toggle which metric widgets to display (Power, Avg Temperature, Occupancy, CO2 Air Quality, Connected Devices).
   - Switch temperature units between Celsius (°C) and Fahrenheit (°F).
   - Pin favorite zones to the **Custom Watchlist** quick control panel.

2. **Interactive 2D Smart Building Floor Plan:**
   - Visualized with SVG coordinates for rooms and zones.
   - Color coded based on temperature comfort bands (cool, comfort, warm, high).
   - Live room occupancy and actuator statuses (AC and lighting).
   - Click any room on the 2D layout to view live sensor telemetry and toggle HVAC, lighting, or air purification.
