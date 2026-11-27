@echo off
setlocal
cd /d "%~dp0"

echo Starting PulseCheck...
echo Backend + website will open in a few seconds.
echo.

where py >nul 2>&1
if errorlevel 1 (
  echo Python launcher "py" was not found. Install Python 3, then run this again.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Creating virtual environment...
  py -3 -m venv .venv
)

echo Checking Python packages...
".venv\Scripts\python.exe" -m pip install -q -r requirements.txt
if errorlevel 1 (
  echo Failed to install Python packages.
  pause
  exit /b 1
)

if not exist "model\model.joblib" (
  echo Training and saving the backend model...
  ".venv\Scripts\python.exe" backend\train.py
  if errorlevel 1 (
    echo Training failed.
    pause
    exit /b 1
  )
)

start "PulseCheck Backend" /D "%~dp0" cmd /k ".venv\Scripts\python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port 8000"

if not exist "frontend\node_modules\" (
  echo Installing frontend packages (first run only)...
  where npm >nul 2>&1
  if errorlevel 1 (
    echo Node.js / npm was not found. Install Node.js, then run this again.
    pause
    exit /b 1
  )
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
echo PulseCheck is running.
echo   Website: http://localhost:5173/
echo   Backend: http://127.0.0.1:8000/
echo Close the two black windows, or double-click stop.bat, when you are done.
echo.
pause
