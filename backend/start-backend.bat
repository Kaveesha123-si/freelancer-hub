@echo off
echo Starting WorkBridge Backend with Email Configuration...
echo.

REM Set environment variables from .env file
set MONGO_URI=mongodb://localhost:27017/freelancemarketplace
set JWT_SECRET=supersecretjwtkeythatshouldbeatleast256bitslong12345
set JWT_EXPIRATION_MS=86400000
set SPRING_LOCAL_PORT=8080

REM Email Configuration - IMPORTANT!
set SPRING_MAIL_USERNAME=sithuminikaveesha600@gmail.com
set SPRING_MAIL_PASSWORD=imphyiwrytcnecyx

REM AI Services
set RECOMMENDATION_SERVICE_URL=http://localhost:5001
set PREDICTION_SERVICE_URL=http://localhost:5002
set SENTIMENT_SERVICE_URL=http://localhost:5003

echo Email configured: %SPRING_MAIL_USERNAME%
echo.
echo Starting Spring Boot application...
echo.

mvnw.cmd spring-boot:run
