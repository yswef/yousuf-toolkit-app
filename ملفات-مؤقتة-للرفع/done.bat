@echo off
rem ============================================================
rem done.bat — run the done script on Windows with a double click
rem WARNING: permanent deletion of the temp folder including commit history
rem ============================================================
cd /d "%~dp0"
where bash >nul 2>nul
if errorlevel 1 (
  echo [X] Git Bash not found. Install Git for Windows first:
  echo     https://git-scm.com/download/win
  pause
  exit /b 1
)
bash "%~dp0done"
pause
