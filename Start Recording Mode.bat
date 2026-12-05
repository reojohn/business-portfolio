@echo off
setlocal
cd /d "%~dp0"
title Portrait in Dots V5.9 - Production / Recording
where node >nul 2>&1
if errorlevel 1 goto :nonode
where npm >nul 2>&1
if errorlevel 1 goto :nonode
if not exist "package.json" goto :missing
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing dependencies - internet required for first setup.
  call npm install
  if errorlevel 1 goto :failed
)
echo Building the optimized production site...
call npm run build
if errorlevel 1 goto :failed
echo.
echo 1 - Recording mode (adaptive quality, 30 FPS target)
echo 2 - Normal production mode (original quality)
echo 3 - Recording mode with renderer diagnostics
choice /C 123 /N /M "Choose mode [1/2/3]: "
if errorlevel 3 goto :diagnostic
if errorlevel 2 goto :normal
if errorlevel 1 goto :record
exit /b 1
:record
set "OPENPATH=/?record=1"
goto :serve
:normal
set "OPENPATH=/"
goto :serve
:diagnostic
set "OPENPATH=/?record=1&diagnostics=1"
goto :serve
:serve
echo Keep this window open while recording. Press Ctrl+C to stop.
call npm run preview -- --open "%OPENPATH%"
if errorlevel 1 goto :failed
exit /b 0
:nonode
echo Node.js and npm are required. Install Node.js 22 LTS and retry.
goto :failed
:missing
echo Extract this patch into your existing project folder first.
:failed
pause
exit /b 1
