@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul || (echo Python 3.9+ is required.& pause & exit /b 1)
where git >nul 2>nul || (echo Git for Windows is required.& pause & exit /b 1)
if not exist "ubanova-32\infer32.py" (
  git clone --depth 1 https://github.com/irhamuba/ubanova-32.git u b a n o v a
)
if errorlevel 1 (echo Could not download UbaNova-32.& pause & exit /b 1)
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (echo Dependency installation failed.& pause & exit /b 1)
echo Setup complete. Run generate.bat to create pixel art.
pause
