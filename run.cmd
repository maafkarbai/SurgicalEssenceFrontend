@echo off
setlocal
cd /d "%~dp0"
where bun >nul 2>&1
if errorlevel 1 (
  echo Bun 1.4.4 or later is required. Install Bun, then try again.
  pause
  exit /b 1
)
call bun scripts\run-local.js %*
if errorlevel 1 (
  echo.
  echo Startup failed. See the message above.
  pause
  exit /b 1
)
