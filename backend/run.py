"""
BuildIQ Backend Server Starter
Run this file directly with Python:
    python run.py
"""
import os
import uvicorn

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8010"))
    print("=" * 60)
    print("  BuildIQ - Smart Building Intelligence Management System")
    print(f"  Backend API starting on http://localhost:{port}")
    print(f"  Swagger Documentation: http://localhost:{port}/docs")
    print("=" * 60)
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
