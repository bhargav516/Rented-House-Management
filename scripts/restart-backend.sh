#!/bin/bash

echo "=========================================="
echo "Restarting Backend"
echo "=========================================="
echo ""

cd backend

echo "✅ Rebuild completed (using previous build)"
echo ""

# Set Java 17
export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

echo "Starting Spring Boot application..."
echo "Press Ctrl+C to stop"
echo ""

mvn spring-boot:run

