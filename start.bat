@echo off
setlocal
cd /d "%~dp0"

echo Starting PulseCheck...
echo.

where npm >nul 2>&1
if errorlevel 1 (
  echo Node.js / npm was not found. Install Node.js, then run this again.
  pause
  exit /b 1
)

if not exist "frontend\node_modules\" (
  echo Installing frontend packages (first run only)...
  pushd frontend
  call npm install
  if errorlevel 1 (
    popd
    echo npm install failed.
    pause
    exit /b 1
  )
  popd
)

start "PulseCheck Website" /D "%~dp0frontend" cmd /k "npm run dev"

echo Waiting for the website...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173/"

echo.
echo PulseCheck is running at http://localhost:5173/
echo Prediction runs in the browser. No Python backend needed.
echo Close the black window, or double-click stop.bat, when you are done.
echo.
pause
