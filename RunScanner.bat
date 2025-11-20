@echo off
title System Scanner Launcher
echo Launching System Scanner...
cd /d "%~dp0"

REM Check if PowerShell Core (pwsh) is available, otherwise use Windows PowerShell
where pwsh >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Using PowerShell Core (High Performance Mode)...
    pwsh -NoProfile -ExecutionPolicy Bypass -File "scan_system.ps1"
) else (
    echo Using Windows PowerShell...
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "scan_system.ps1"
)
