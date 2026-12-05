@echo off
setlocal
cd /d "%~dp0"
title Portrait in Dots V4 - React + Vite
if not exist "package.json" (
  echo ERROR: Extract the entire V4 ZIP before launching.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 goto :nonode
where npm >nul 2>&1
if errorlevel 1 goto :nonode
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit((a===18&&b>=18)||(a===20&&b>=9)||a>=22?0:1)"
if errorlevel 1 goto :nonode
if not exist "node_modules\.bin\vite.cmd" goto :install
if not exist "node_modules\react\package.json" goto :install
if not exist "node_modules\react-dom\package.json" goto :install
if not exist "node_modules\@vitejs\plugin-react\package.json" goto :install
goto :run
:install
echo Installing React and Vite dependencies. Internet required for first setup.
call npm install
if errorlevel 1 (
  echo ERROR: Dependency installation failed. Check your internet connection and retry.
  pause
  exit /b 1
)
:run
echo Starting V4 on localhost. Keep this window open.
echo Press Ctrl+C or close this window to stop.
call npm run dev -- --open
if errorlevel 1 pause
exit /b
:nonode
echo ERROR: Node.js and npm are required. Install Node.js 22 LTS or newer from https://nodejs.org/ and reopen this launcher.
pause
exit /b 1
