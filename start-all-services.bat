@echo off
echo [INFO] Starting all AI Freelance Marketplace services...

:: Start Backend
echo [INFO] Starting Backend on port 8080...
start "Backend" /D "backend" cmd /c "mvnw.cmd spring-boot:run"

:: Start Frontend
echo [INFO] Starting Frontend on port 5173...
start "Frontend" /D "frontend" cmd /c "npm run dev"

:: Start AI Recommendation Service
echo [INFO] Starting AI Recommendation Service on port 5001...
start "AI-Rec" /D "ai-services\recommendation-service" cmd /c "python app.py"

:: Start AI Sentiment Service
echo [INFO] Starting AI Sentiment Service on port 5003...
start "AI-Sent" /D "ai-services\sentiment-service" cmd /c "python app.py"

:: Start AI Prediction Service
echo [INFO] Starting AI Prediction Service on port 5002...
start "AI-Pred" /D "ai-services\prediction-service" cmd /c "python app.py"

echo [SUCCESS] All services are starting in separate windows.
echo [!] Please ensure MongoDB is running on localhost:27017.
pause
