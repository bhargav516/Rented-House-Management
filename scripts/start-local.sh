#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Rented House Management - Local Development${NC}"
echo ""

# Check if podman-compose is installed
if ! command -v podman-compose &> /dev/null; then
    echo -e "${RED}❌ podman-compose not found${NC}"
    echo "Install it with: pip3 install podman-compose"
    echo "Or use: brew install podman-compose (if available)"
    exit 1
fi

# Start databases
echo -e "${BLUE}📦 Starting PostgreSQL and Redis...${NC}"
podman-compose -f podman-compose.yml up -d

# Wait for services
echo -e "${BLUE}⏳ Waiting for services to be ready...${NC}"
sleep 5

# Check if services are running
if podman ps | grep -q "rented-house-postgres"; then
    echo -e "${GREEN}✅ PostgreSQL is running on port 5432${NC}"
else
    echo -e "${RED}❌ PostgreSQL failed to start${NC}"
    exit 1
fi

if podman ps | grep -q "rented-house-redis"; then
    echo -e "${GREEN}✅ Redis is running on port 6379${NC}"
else
    echo -e "${RED}❌ Redis failed to start${NC}"
    exit 1
fi

# Additional wait for PostgreSQL to be fully ready
echo -e "${BLUE}⏳ Waiting for PostgreSQL to be fully ready...${NC}"
sleep 3

# Verify database exists
echo -e "${BLUE}🔍 Verifying database setup...${NC}"
DB_EXISTS=$(podman exec rented-house-postgres psql -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname='rented_house_db'" 2>/dev/null)

if [ "$DB_EXISTS" = "1" ]; then
    echo -e "${GREEN}✅ Database 'rented_house_db' is ready${NC}"
else
    echo -e "${YELLOW}⚠️  Database doesn't exist, creating it...${NC}"
    podman exec rented-house-postgres psql -U postgres -c "CREATE DATABASE rented_house_db;" 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Database 'rented_house_db' created successfully${NC}"
    else
        echo -e "${RED}❌ Failed to create database${NC}"
        echo -e "${YELLOW}The database might already exist or there was an error${NC}"
    fi
fi

echo ""
echo -e "${GREEN}✅ All services started successfully!${NC}"
echo ""
echo -e "${BLUE}📝 Next steps:${NC}"
echo ""
echo "  Terminal 1 - Start Backend:"
echo "  $ cd backend && mvn spring-boot:run"
echo ""
echo "  Terminal 2 - Start Frontend:"
echo "  $ cd frontend && npm run dev"
echo ""
echo -e "${BLUE}🌐 Access points:${NC}"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8080/api"
echo "  PostgreSQL: localhost:5432"
echo "  Redis: localhost:6379"
echo ""
echo -e "${BLUE}🛑 To stop services:${NC}"
echo "  $ podman-compose -f podman-compose.yml down"
echo ""

