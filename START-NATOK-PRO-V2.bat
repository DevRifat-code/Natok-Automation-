@echo off
TITLE Natok Automation Pro V2 - Soft Cloud BD
COLOR 0B

echo ===============================================================================
echo                NATOK AUTOMATION PRO V2 - SOFT CLOUD BD
echo           AI Video Creation Studio for Bangla Drama, Shorts & Reels
echo ===============================================================================
echo.

:: 1. Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in PATH!
    echo Please download and install Node.js (v18+) from https://nodejs.org/
    pause
    exit /b
)
echo [OK] Node.js is detected.

:: 2. Check FFmpeg
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] FFmpeg is not detected in your Windows PATH!
    echo Video rendering, frame extraction, and audio mixing require FFmpeg.
    echo Please install FFmpeg (https://ffmpeg.org/download.html) and add to PATH.
    echo.
) else (
    echo [OK] FFmpeg is detected.
)

:: 3. Install dependencies if node_modules does not exist
if not exist "node_modules\" (
    echo [INFO] First time setup: Installing npm dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install npm dependencies.
        pause
        exit /b
    )
)

:: 4. Start Studio Server and open browser
echo.
echo [INFO] Starting Natok Automation Pro V2 Studio on http://localhost:3000 ...
echo [INFO] Press Ctrl+C in this console window to stop the server anytime.
echo.

start "" "http://localhost:3000"
npm run dev

pause
