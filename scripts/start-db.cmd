@echo off
REM Starts the kaamconnect MySQL instance on port 3307.
REM This is a standalone instance (not a Windows service), so run this
REM again after every reboot before starting the app.
REM Safe to run when already running (mysqld will just refuse the port).
netstat -ano | findstr ":3307 " | findstr LISTENING >nul
if %errorlevel%==0 (
  echo MySQL is already listening on port 3307.
  exit /b 0
)
start "" /D "C:\ProgramData\MySQL\kaamconnect3307" /MIN "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --defaults-file=C:/ProgramData/MySQL/kaamconnect3307/my.ini
echo Starting MySQL on port 3307...
:wait
timeout /t 1 /nobreak >nul
netstat -ano | findstr ":3307 " | findstr LISTENING >nul
if %errorlevel% neq 0 goto wait
echo MySQL is up on 127.0.0.1:3307 (database: kaamconnect).
