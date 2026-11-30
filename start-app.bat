@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
title Veltrix FX - AI Financial Market Analysis ^& Risk System

cd /d "%~dp0"

echo ============================================================================
echo   VELTRIX FX - AI Financial Market Analysis, Risk Detection ^& Paper Trading
echo ============================================================================
echo.

:: 1. Verify Node.js is installed
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in your system PATH.
    echo         Please download and install Node.js LTS from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Node.js detected: !NODE_VER!

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm was not found. Please reinstall Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: 2. Ensure .env file exists
if not exist ".env" (
    if exist ".env.example" (
        echo [INFO] Creating .env file from .env.example...
        copy /Y ".env.example" ".env" >nul
        echo [NOTE] Please add your GEMINI_API_KEY inside .env for full AI explanations.
        echo.
    ) else (
        echo [INFO] Creating default .env file...
        (
            echo GEMINI_API_KEY="MY_GEMINI_API_KEY"
            echo APP_URL="http://localhost:3000"
            echo DATABASE_PATH="./data/veltrix_fx.db"
        ) > ".env"
    )
)

findstr /C:"MY_GEMINI_API_KEY" ".env" >nul 2>&1
if not errorlevel 1 (
    echo [TIP] GEMINI_API_KEY in .env is still set to the placeholder value.
    echo       Core charts, risk engine, CSV stats, and paper trading work immediately;
    echo       set your real GEMINI_API_KEY in .env to enable Gemini AI insights.
    echo.
)

:: 3. Install dependencies if node_modules is missing
if not exist "node_modules" (
    echo [INFO] First-time setup: installing project dependencies...
    echo        This may take 1-2 minutes.
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection or Node.js version.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully.
    echo.
) else (
    echo [OK] Dependencies folder ^(node_modules^) found.
)

:: 4. Check if port 3000 is already listening
netstat -ano 2>nul | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [INFO] Port 3000 is already in use. Opening http://localhost:3000 in your browser...
    start "" "http://localhost:3000"
    echo.
    pause
    exit /b 0
)

:: 5. Open browser automatically once server starts, then run the full-stack server
echo [START] Starting Veltrix FX full-stack server on http://localhost:3000 ...
echo         Keep this window open while using the app. Press Ctrl+C to stop.
echo.

start "" /b cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"

call npm run dev

if errorlevel 1 (
    echo.
    echo [ERROR] The server stopped with an error. Review the messages above.
    echo.
    pause
    exit /b 1
)

endlocal
