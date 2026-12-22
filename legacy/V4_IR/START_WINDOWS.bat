@echo off
setlocal
cd /d "%~dp0"
set PORT=8000

echo ==================================================
echo  Sausanas simulatora lokalais serveris - NODE
echo ==================================================
echo.
echo Programma NAV japalaiž ar index.html dubultklikski.
echo Atversies caur: http://127.0.0.1:%PORT%/
echo.
echo SVARIGI: neaizver so logu, kamer serveris darbojas.
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo KLuda: Node.js nav atrasts.
  echo Uzinstale Node.js vai palaid no Cursor terminala, ja Node tur ir pieejams.
  pause
  exit /b 1
)

start "" "http://127.0.0.1:%PORT%/"
echo Izmantoju Node serveri: node scripts\local-server.cjs %PORT%
echo.
node scripts\local-server.cjs %PORT%

echo.
echo Serveris apstajas.
pause
endlocal
