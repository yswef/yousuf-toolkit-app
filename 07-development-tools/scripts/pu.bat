@echo off
rem ============================================================
rem pu.bat — run the pu script on Windows with a double click
rem Compresses the temp upload folder and pushes it to GitHub (via Git Bash)
rem ============================================================
cd /d "%~dp0"
where bash >nul 2>nul
if errorlevel 1 (
  echo [X] Git Bash not found. Install Git for Windows first:
  echo     https://git-scm.com/download/win
  pause
  exit /b 1
)
bash "%~dp0pu"
pause
