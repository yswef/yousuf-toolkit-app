@echo off
rem ============================================================
rem pu.bat — تشغيل سكربت pu على Windows بنقرة مزدوجة
rem يضغط مجلد «ملفات-مؤقتة-للرفع» ويرفعه إلى GitHub (عبر Git Bash)
rem ============================================================
cd /d "%~dp0"
where bash >nul 2>nul
if errorlevel 1 (
  echo [X] لم يُعثر على Git Bash. ثبّت Git for Windows أولاً من:
  echo     https://git-scm.com/download/win
  pause
  exit /b 1
)
bash "%~dp0pu"
pause
