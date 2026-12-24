@echo off
cd /d "%~dp0"
if not exist "node_modules\electron" (echo Hay chay CAI_DAT.bat truoc. & pause & exit /b 1)
call npm run check
if errorlevel 1 (pause & exit /b 1)
call npm run dist
if errorlevel 1 (echo Tao bo cai that bai. & pause & exit /b 1)
start "" "%~dp0dist"
pause
