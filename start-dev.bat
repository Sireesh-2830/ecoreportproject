@echo off
echo ========================================================
echo   Starting Eco Report Full-Stack System
echo ========================================================
echo.
echo Starting Backend API Server (Port 5000)...
start "Eco Report - Backend Server" cmd /k "cd server && npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend Vite Dev Server (Port 5173)...
start "Eco Report - Frontend Client" cmd /k "cd client && npm run dev"

echo.
echo ========================================================
echo   Both servers launched!
echo   Open your browser at: http://localhost:5173
echo ========================================================
pause
