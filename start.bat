@echo off
chcp 65001 > nul
cd /d "%~dp0"

echo ================================
echo Sistema testuvannya studentiv
echo ================================
echo.

python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found!
    echo Download Python from https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [1/3] Installing dependencies...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies
    echo Trying alternative method...
    python -m ensurepip --default-pip
    python -m pip install -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Still failed. Please install manually:
        echo python -m pip install flask flask-cors
        pause
        exit /b 1
    )
)

echo.
echo [2/3] Starting server...
echo.
echo ================================
echo Server running at http://localhost:5000
echo Press Ctrl+C to stop
echo ================================
echo.

start /min cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5000"

echo [3/3] Server is running...
python server.py

pause
