@echo off
title GoldenApplePie Blog - Launcher
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ============================================
echo    GoldenApplePie Blog  -  Launcher
echo ============================================
echo.

rem ---- Reuse existing server ----
rem If localhost:4000 returns 200, blog is already running.
rem Just open it and exit - no restart, no killing other processes.
for /f %%c in ('curl -s -o NUL -w "%%{http_code}" http://localhost:4000/ 2^>nul') do set "code=%%c"
if "!code!"=="200" (
  echo [*] Blog already running: http://localhost:4000/
  echo [*] Window will close in 3s...
  start "" "http://localhost:4000/"
  timeout /t 3 >nul
  exit /b 0
)

rem ---- Pick a free port (scan upward from 4000) ----
set /a PORT=4000
:findport
netstat -ano | findstr ":!PORT! " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  set /a PORT+=1
  if !PORT! LSS 4010 goto findport
)

echo [*] Starting preview server on port !PORT!...
echo [*] Visit: http://localhost:!PORT!/
echo [*] Press Ctrl+C to stop
echo.
start "" "http://localhost:!PORT!/"
npx hexo server -p !PORT!

echo.
echo [*] Server stopped.
pause