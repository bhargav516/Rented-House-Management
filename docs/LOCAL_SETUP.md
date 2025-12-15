# Local Development Setup with Podman

This guide shows how to run PostgreSQL and Redis using Podman, while running the backend and frontend locally on your machine.

## Prerequisites

- Podman installed (`brew install podman` on macOS)
- Java 17+
- Maven 3.6+
- Node.js 18+
- npm

## Step 1: Start PostgreSQL and Redis with Podman

### Option A: Using podman-compose (Recommended)

1. **Install podman-compose** (if not already installed)
```bash
pip3 install podman-compose
```

2. **Start the services**
```bash
podman-compose -f podman-compose.yml up -d
```

3. **Check services are running**
```bash
podman-compose -f podman-compose.yml ps
```

4. **View logs**
```bash
podman-compose -f podman-compose.yml logs -f
```

5. **Stop services**
```bash
podman-compose -f podman-compose.yml down
```

### Option B: Using Docker Compose with Podman

Podman can emulate Docker commands:

```bash
# Start services
podman-compose up -d

# Or if you have docker-compose aliased to podman-compose
docker-compose up -d
```

### Option C: Using Podman directly (without compose)

```bash
# Create a network
podman network create rented-house-network

# Start PostgreSQL
podman run -d \
  --name rented-house-postgres \
  --network rented-house-network \
  -e POSTGRES_DB=rented_house_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -v postgres_data:/var/lib/postgresql/data \
  postgres:15-alpine

# Start Redis
podman run -d \
  --name rented-house-redis \
  --network rented-house-network \
  -p 6379:6379 \
  -v redis_data:/data \
  redis:7-alpine

# Check running containers
podman ps

# View logs
podman logs rented-house-postgres
podman logs rented-house-redis

# Stop containers
podman stop rented-house-postgres rented-house-redis

# Remove containers
podman rm rented-house-postgres rented-house-redis
```

## Step 2: Verify Database Connection

```bash
# Connect to PostgreSQL
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db

# Test Redis
podman exec -it rented-house-redis redis-cli ping
# Should return: PONG
```

## Step 3: Run Backend Locally

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Ensure application.yml is configured for localhost**
The default configuration should work:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/rented_house_db
    username: postgres
    password: postgres
  data:
    redis:
      host: localhost
      port: 6379
  liquibase:
    enabled: true
    change-log: classpath:db/changelog/db.changelog-master.yaml
```

3. **Run the backend**
```bash
# Clean build and run
mvn clean spring-boot:run

# Or build and run jar
mvn clean package -DskipTests
java -jar target/*.jar
```

**Note**: On first startup, Liquibase will automatically create all database tables. Watch the logs for:
```
Liquibase: Update has been successful.
```

Backend will be available at: **http://localhost:8080/api**

### Verify Backend is Running
```bash
# Test health endpoint (if you add one)
curl http://localhost:8080/api/buildings

# You should see a 401 Unauthorized (which is correct - you need to login first)
```

### Working with Liquibase

The project uses Liquibase for database migrations. See [LIQUIBASE.md](backend/LIQUIBASE.md) for detailed documentation.

**Common Liquibase commands:**
```bash
# View migration status
mvn liquibase:status

# Generate SQL without executing
mvn liquibase:updateSQL

# Rollback last changeset
mvn liquibase:rollback -Dliquibase.rollbackCount=1

# View database changelog
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db -c "SELECT * FROM databasechangelog ORDER BY dateexecuted DESC;"
```

## Step 4: Run Frontend Locally

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies** (first time only)
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

Frontend will be available at: **http://localhost:3000**

## Step 5: Test the Complete Setup

1. **Open browser**: http://localhost:3000
2. **Register a new account** (use role: LANDLORD)
3. **Login** with your credentials
4. **Create a building** to verify everything works

## Useful Podman Commands

### Check Container Status
```bash
podman ps                           # Running containers
podman ps -a                        # All containers
podman stats                        # Resource usage
```

### Container Management
```bash
podman start rented-house-postgres  # Start container
podman stop rented-house-postgres   # Stop container
podman restart rented-house-postgres # Restart container
podman logs -f rented-house-postgres # Follow logs
```

### Volume Management
```bash
podman volume ls                    # List volumes
podman volume inspect postgres_data # Inspect volume
podman volume rm postgres_data      # Remove volume (when stopped)
```

### Network Management
```bash
podman network ls                   # List networks
podman network inspect rented-house-network
```

### Cleanup
```bash
# Stop and remove all containers
podman stop rented-house-postgres rented-house-redis
podman rm rented-house-postgres rented-house-redis

# Remove volumes (WARNING: This deletes all data!)
podman volume rm postgres_data redis_data

# Remove network
podman network rm rented-house-network

# Or remove everything
podman-compose -f podman-compose.yml down -v
```

## Troubleshooting

### Podman is not found
```bash
# Install on macOS
brew install podman

# Initialize podman machine (macOS)
podman machine init
podman machine start
```

### Port already in use
```bash
# Find process using port 5432
lsof -ti:5432 | xargs kill -9

# Or change the port in podman-compose.yml
ports:
  - "5433:5432"  # Use 5433 instead
```

### Cannot connect from backend
```bash
# Make sure containers are running
podman ps

# Check if ports are exposed correctly
podman port rented-house-postgres
podman port rented-house-redis

# On macOS with Podman machine, use:
podman machine inspect
```

### Backend cannot connect to database
If using Podman machine on macOS, you might need to use:
```yaml
# In application.yml
spring:
  datasource:
    url: jdbc:postgresql://host.containers.internal:5432/rented_house_db
```

Or just use localhost since containers are exposing ports to your host.

### Permission Issues
```bash
# Fix SELinux labels (Linux only)
podman run --security-opt label=disable ...
```

## Quick Start Script

Create a file `start-services.sh`:

```bash
#!/bin/bash

echo "Starting PostgreSQL and Redis with Podman..."

# Using podman-compose
podman-compose -f podman-compose.yml up -d

echo "Waiting for services to be ready..."
sleep 5

echo "Checking service status..."
podman ps

echo ""
echo "✅ Services are running!"
echo "PostgreSQL: localhost:5432"
echo "Redis: localhost:6379"
echo ""
echo "Now you can start:"
echo "1. Backend: cd backend && mvn spring-boot:run"
echo "2. Frontend: cd frontend && npm run dev"
```

Make it executable:
```bash
chmod +x start-services.sh
./start-services.sh
```

## Development Workflow

### Daily Workflow
```bash
# 1. Start databases
podman-compose -f podman-compose.yml up -d

# 2. Start backend (in one terminal)
cd backend && mvn spring-boot:run

# 3. Start frontend (in another terminal)
cd frontend && npm run dev

# 4. When done, stop databases
podman-compose -f podman-compose.yml down
```

### Full Reset (Clean Start)
```bash
# Stop and remove everything
podman-compose -f podman-compose.yml down -v

# Start fresh
podman-compose -f podman-compose.yml up -d

# Database will be empty, so you'll need to register again
```

## Environment Variables

Create a `.env` file in the root directory (optional):
```bash
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=rented_house_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Backend
BACKEND_PORT=8080

# Frontend
FRONTEND_PORT=3000
```

## Performance Tips

1. **Allocate more resources to Podman machine** (macOS):
```bash
podman machine set --cpus 4 --memory 4096
```

2. **Use named volumes** instead of bind mounts for better performance

3. **Monitor resource usage**:
```bash
podman stats
```

## Production Considerations

For production deployment:
1. Use proper secrets management (not hardcoded passwords)
2. Set up proper networking/firewall rules
3. Configure SSL/TLS for database connections
4. Use managed database services (AWS RDS, etc.)
5. Set up proper backup strategies

---

Happy coding! 🚀

