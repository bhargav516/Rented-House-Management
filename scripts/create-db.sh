#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🗄️  Creating Database - Rented House Management${NC}"
echo ""

# Check if PostgreSQL container is running
if ! podman ps | grep -q "rented-house-postgres"; then
    echo -e "${RED}❌ PostgreSQL container is not running${NC}"
    echo "Start it with: ./start-local.sh"
    exit 1
fi

echo -e "${BLUE}Checking if database exists...${NC}"

# Check if database exists
DB_EXISTS=$(podman exec rented-house-postgres psql -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname='rented_house_db'" 2>/dev/null)

if [ "$DB_EXISTS" = "1" ]; then
    echo -e "${GREEN}✅ Database 'rented_house_db' already exists${NC}"
else
    echo -e "${YELLOW}Creating database 'rented_house_db'...${NC}"
    
    # Create the database
    podman exec rented-house-postgres psql -U postgres -c "CREATE DATABASE rented_house_db;" 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Database 'rented_house_db' created successfully${NC}"
    else
        echo -e "${RED}❌ Failed to create database${NC}"
        exit 1
    fi
fi

# Grant privileges
echo -e "${BLUE}Setting up permissions...${NC}"
podman exec rented-house-postgres psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE rented_house_db TO postgres;" 2>/dev/null

# Create schema and grant permissions
podman exec rented-house-postgres psql -U postgres -d rented_house_db -c "
CREATE SCHEMA IF NOT EXISTS public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;
" 2>/dev/null

echo -e "${GREEN}✅ Database setup complete!${NC}"
echo ""
echo "Database Details:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: rented_house_db"
echo "  User: postgres"
echo "  Password: postgres"
echo ""
echo "You can now run the backend:"
echo "  cd backend && mvn spring-boot:run"


