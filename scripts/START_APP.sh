#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}  Starting Rented House Management${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""

# Set Java 17
export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

echo -e "${YELLOW}Java Version:${NC}"
java -version
echo ""

# Check if PostgreSQL is running
echo -e "${YELLOW}Checking PostgreSQL...${NC}"
if ! podman ps | grep -q rented-house-postgres; then
    echo -e "${YELLOW}Starting PostgreSQL and Redis...${NC}"
    ./start-local.sh
    sleep 3
fi

echo -e "${GREEN}✓ PostgreSQL is running${NC}"
echo ""

# Start backend
echo -e "${YELLOW}Starting Backend...${NC}"
cd backend
mvn spring-boot:run

