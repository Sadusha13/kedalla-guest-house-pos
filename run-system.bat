@echo off
title Kedalla Guest House ^& POS System
color 0A

echo ================================================================
echo        KEDALLA GUEST HOUSE ^& POS MANAGEMENT SYSTEM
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
start "Kedalla POS Backend" cmd /k "cd /d "%~dp0backend" && mvnw.cmd spring-boot:run"

echo [2/3] Waiting for Backend Server to initialize...
:WAIT_BACKEND
powershell -Command "try { $r = Invoke-RestMethod -Uri 'http://localhost:8080/api/health' -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    timeout /t 3 /nobreak >nul
    echo       Still waiting for backend on http://localhost:8080 ...
    goto WAIT_BACKEND
)
echo       Backend is online and ready!

echo.
echo [3/3] Starting Vite Frontend on Port 5173...
start "Kedalla POS Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 4 /nobreak >nul

echo.
echo Launching Web Browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo ================================================================
echo  System is running! Keep both backend & frontend windows open.
echo.
echo  Access URLs:
echo    - On this PC:      http://localhost:5173
echo    - On Mobile Phone: Check the "Network" URL in Frontend window
echo                       (e.g. http://192.168.0.200:5173)
echo.
echo  Default Logins:
echo    - Owner: owner / owner123   (Full admin & financial access)
echo    - Staff: staff / Staff@123  (Front desk operations)
echo ================================================================
pause
