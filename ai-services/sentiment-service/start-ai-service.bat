@echo off
echo Starting Freelancer Hub - Sentiment AI Service...
echo.
cd /d "%~dp0"
python app.py
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Error: Failed to start the AI service. 
    echo Please make sure Python and required dependencies (flask, scikit-learn, numpy) are installed.
    pause
)
