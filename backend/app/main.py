from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import api_router

app = FastAPI(
    title="BuildIQ - Smart Building Intelligence Management System",
    description="Backend REST API for BuildIQ Personalized 2D Smart Building Dashboard",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Configuration
# Ensures seamless Axios requests from the React frontend running on port 5173 / localhost
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "*",  # Allow custom host bindings during development
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount REST API Router
app.include_router(api_router)


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to BuildIQ Smart Building Intelligence API",
        "documentation": "/docs",
        "health_check": "/api/health",
        "building_summary": "/api/building/summary",
        "floors": "/api/building/floors",
        "preferences": "/api/preferences",
    }
