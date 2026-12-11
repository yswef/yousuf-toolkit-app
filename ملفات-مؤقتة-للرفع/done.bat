@echo off
rem ============================================================
rem done.bat — تشغيل سكربت done على Windows بنقرة مزدوجة
rem ⚠️ حذف نهائي للمجلد المؤقت حتى من تاريخ الكومتات
rem ============================================================
cd /d "%~dp0"
where bash >nul 2>nul
if errorlevel 1 (
  echo [X] لم يُعثر على Git Bash. ثبّت Git for Windows أولاً من:
  echo     https://git-scm.com/download/win
  pause
  exit /b 1
)
bash "%~dp0done"
pause
