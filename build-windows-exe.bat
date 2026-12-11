@echo off
chcp 65001 >nul
echo ============================================
echo   Boundless Swordsman - Windows EXE Builder
echo ============================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [Error] Node.js is not installed. Please install Node.js LTS from https://nodejs.org
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing project dependencies...
  call npm install
  if %ERRORLEVEL% NEQ 0 exit /b 1
)

if not exist node_modules\electron (
  echo Installing Electron and electron-builder for Windows packaging...
  call npm install --no-save electron electron-builder
  if %ERRORLEVEL% NEQ 0 exit /b 1
)

echo Building web assets...
call npm run build
if %ERRORLEVEL% NEQ 0 exit /b 1

echo Packaging Windows EXE into release\ ...
call npx electron-builder --win --config electron-builder.yml
if %ERRORLEVEL% NEQ 0 exit /b 1

echo.
echo Done! Check the "release" folder for BoundlessSwordsman-Portable.exe
pause
