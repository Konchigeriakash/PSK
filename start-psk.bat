@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

title Parvati Shankar Oils - Dev Launcher

echo ============================================================
echo   Parvati Shankar Cold Pressed Edible Oil Unit
echo   Full-Stack Local Launcher (Backend :8081 + Frontend :5173)
echo ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js was not found on PATH. Please install Node.js 22.12+.
    pause
    exit /b 1
)

where mvn >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Maven ^(mvn^) was not found on PATH. Please install Maven or add it to PATH.
    pause
    exit /b 1
)

if not defined APP_AUTH_COOKIE_SECURE set APP_AUTH_COOKIE_SECURE=false

if not defined APP_JWT_SECRET (
    echo [ERROR] Set APP_JWT_SECRET to a unique Base64-encoded key before running this launcher.
    echo See README.md for local configuration.
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo [INFO] Installing frontend dependencies...
    pushd frontend
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        popd
        pause
        exit /b 1
    )
    popd
)

netstat -ano | findstr ":5432 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo [WARN] PostgreSQL does not appear to be listening on port 5432.
    echo        Ensure PostgreSQL is running with database: cold_pressed_oil_db
    echo        ^(or set SPRING_DATASOURCE_URL if using Neon/remote Postgres^).
    echo.
)

echo [1/2] Starting Spring Boot Backend on http://localhost:8081 ...
start "PSK Backend (Spring Boot :8081)" cmd /k "cd /d "%~dp0backend" && mvn spring-boot:run"

echo [2/2] Starting Vite Frontend on http://localhost:5173 ...
start "PSK Frontend (Vite :5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Waiting for frontend dev server to initialize...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo ============================================================
echo   Servers launched in separate windows!
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:8081
echo.
echo   Register a customer locally or configure optional bootstrap accounts.
echo ============================================================
echo.
pause
