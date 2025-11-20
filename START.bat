@echo off
echo =====================================
echo   SystemScanner Pro - Quick Launch
echo =====================================
echo.

cd /d "%~dp0"

REM Check if node_modules exists
if not exist "node_modules\" (
    echo Dependencies not installed. Running installation...
    echo.
    call powershell -ExecutionPolicy Bypass -File "INSTALL.ps1"
) else (
    echo Starting SystemScanner Pro...
    echo.
    npm run dev
)

pause
