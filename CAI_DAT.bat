@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Can cai Node.js LTS truoc. & pause & exit /b 1)
call npm install
if errorlevel 1 (echo Cai thu vien that bai. & pause & exit /b 1)
call npm run check
if errorlevel 1 (echo Kiem tra ma nguon that bai. & pause & exit /b 1)
call npm start
pause
