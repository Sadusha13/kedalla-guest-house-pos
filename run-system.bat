@echo off
title Kedalla Guest House & POS System
color 0A

echo ================================================================
echo        KEDALLA GUEST HOUSE & POS MANAGEMENT SYSTEM
echo ================================================================
echo.
echo  Default User Credentials:
echo    - OWNER Account:  Username: owner  ^| Password: owner123
echo    - STAFF Account:  Username: staff  ^| Password: Staff@123
echo.
echo ================================================================
echo.

cd /d "%~dp0"

echo [1/3] Starting Spring Boot Backend Server on Port 8080...
start "Kedalla POS Backend (Port 8080)" cmd /k "cd /d "%~dp0backend" && .\mvnw.cmd spring-boot:run"

echo [2/3] Waiting for Backend Server to initialize...
:WAIT_BACKEND
powershell -Command "try { $r = Invoke-RestMethod -Uri 'http://localhost:8080/api/health' -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    timeout /t 2 /nobreak >nul
    echo       Still waiting for backend on http://localhost:8080...
    goto WAIT_BACKEND
)
echo       Backend is online and ready!

echo.
echo [3/3] Starting Vite Frontend on Port 5173...
start "Kedalla POS Frontend (Port 5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo Launching Web Browser at http://localhost:5173...
start http://localhost:5173

echo.
echo ================================================================
echo  System is fully running! Keep the backend & frontend windows open.
echo ================================================================
pause
