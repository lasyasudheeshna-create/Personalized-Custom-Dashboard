"""
BuildIQ Backend Server Starter
Run this file directly with Python:
    python run.py
"""
import uvicorn

if __name__ == "__main__":
    print("=" * 60)
    print("  BuildIQ - Smart Building Intelligence Management System")
    print("  Backend API starting on http://localhost:8000")
    print("  Swagger Documentation: http://localhost:8000/docs")
    print("=" * 60)
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
