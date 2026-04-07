#!/bin/bash
echo "Starting WorkBridge Backend with Email Configuration..."
echo ""

# Set environment variables from .env file
export MONGO_URI=mongodb://localhost:27017/freelancemarketplace
export JWT_SECRET=supersecretjwtkeythatshouldbeatleast256bitslong12345
export JWT_EXPIRATION_MS=86400000
export SPRING_LOCAL_PORT=8080

# Email Configuration - IMPORTANT!
export SPRING_MAIL_USERNAME=sithuminikaveesha600@gmail.com
export SPRING_MAIL_PASSWORD=imphyiwrytcnecyx

# AI Services
export RECOMMENDATION_SERVICE_URL=http://localhost:5001
export PREDICTION_SERVICE_URL=http://localhost:5002
export SENTIMENT_SERVICE_URL=http://localhost:5003

echo "Email configured: $SPRING_MAIL_USERNAME"
echo ""
echo "Starting Spring Boot application..."
echo ""

./mvnw spring-boot:run
