@echo off
cd /d "c:\Users\ADMIN\Desktop\Personalized Custom\backend"
"c:\Users\ADMIN\Desktop\Personalized Custom\backend\venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000
