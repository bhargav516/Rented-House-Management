#!/bin/bash

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${BLUE}🛑 Stopping local services...${NC}"

podman-compose -f podman-compose.yml down

echo -e "${GREEN}✅ All services stopped${NC}"
echo ""
echo "To remove all data (volumes), run:"
echo "  $ podman-compose -f podman-compose.yml down -v"
echo ""


