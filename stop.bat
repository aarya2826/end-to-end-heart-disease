@echo off
echo Stopping PulseCheck servers...

for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":8000" ^| findstr "LISTENING"') do (
  taskkill /PID %%p /F >nul 2>&1
)

for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
  taskkill /PID %%p /F >nul 2>&1
)

taskkill /FI "WINDOWTITLE eq PulseCheck Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq PulseCheck Website*" /T /F >nul 2>&1

echo Done. You can start again anytime with start.bat or the Desktop shortcut.
pause
