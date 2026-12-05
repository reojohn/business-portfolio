@echo off
setlocal
cd /d "%~dp0"
node scripts\setup-gyroscope.mjs
if errorlevel 1 (
  echo.
  echo Setup did not finish. Read the error above before retrying.
) else (
  echo.
  echo Ready. Open Start System.bat to test your portfolio.
)
pause
