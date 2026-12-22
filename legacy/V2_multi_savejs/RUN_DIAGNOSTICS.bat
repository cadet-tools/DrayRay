@echo off
cd /d "%~dp0"
echo ==================================================
echo  Diagnostika - NODE START
 echo ==================================================
echo.
echo Mape:
cd
echo.
echo Node:
where node
node -v
echo.
echo Ports 8000:
netstat -ano | findstr :8000
echo.
echo Megina palaist serveri ar Node tagad...
node scripts\local-server.cjs 8000
pause
