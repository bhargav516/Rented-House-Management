# Troubleshooting Guide

Common issues and their solutions for the Rented House Management application.

## Database Issues

### Error: "Cannot create a database when multi-database mode is disabled"

This error occurs when trying to connect to a database that doesn't exist yet.

**Solution 1: Run the create-db script**
```bash
chmod +x create-db.sh
./create-db.sh
```

**Solution 2: Create database manually**
```bash
# Connect to PostgreSQL container
podman exec -it rented-house-postgres psql -U postgres

# Create the database
CREATE DATABASE rented_house_db;

# Grant permissions
GRANT ALL PRIVILEGES ON DATABASE rented_house_db TO postgres;

# Exit
\q
```

**Solution 3: Restart containers with fresh data**
```bash
# Stop and remove all data
podman-compose -f podman-compose.yml down -v

# Start fresh
./start-local.sh
```

### Error: "Database does not exist"

**Check if database exists:**
```bash
podman exec rented-house-postgres psql -U postgres -l
```

**Create the database:**
```bash
podman exec rented-house-postgres psql -U postgres -c "CREATE DATABASE rented_house_db;"
```

### Error: "Connection refused" or "Could not connect to database"

**Check if PostgreSQL is running:**
```bash
podman ps | grep postgres
```

**Check PostgreSQL logs:**
```bash
podman logs rented-house-postgres
```

**Restart PostgreSQL:**
```bash
podman restart rented-house-postgres
```

**Wait for PostgreSQL to be ready:**
```bash
# The healthcheck might still be running
podman-compose -f podman-compose.yml ps
# Wait until status shows "healthy"
```

### Error: "FATAL: password authentication failed"

**Reset the container with clean data:**
```bash
podman-compose -f podman-compose.yml down -v
podman-compose -f podman-compose.yml up -d
```

### Database is Empty (No Tables)

This means Liquibase hasn't run yet.

**Solution:**
```bash
# Start the backend - Liquibase will create tables automatically
cd backend
mvn clean spring-boot:run
```

Watch for this in the logs:
```
Liquibase: Update has been successful.
```

**Verify tables were created:**
```bash
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db

# List tables
\dt

# Should show: users, buildings, floors, houses, documents
```

## Backend Issues

### Error: "Port 8080 already in use"

**Find and kill the process:**
```bash
lsof -ti:8080 | xargs kill -9
```

### Error: "Unable to acquire JDBC Connection"

This means the backend can't connect to PostgreSQL.

**Check connection details:**
```bash
# Verify PostgreSQL is running
podman ps | grep postgres

# Test connection
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db
```

**Check application.yml:**
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/rented_house_db
    username: postgres
    password: postgres
```

### Error: "Schema validation failed"

This happens when Liquibase changesets don't match the database state.

**Solution 1: Clean start**
```bash
# Drop and recreate database
podman exec -it rented-house-postgres psql -U postgres

DROP DATABASE rented_house_db;
CREATE DATABASE rented_house_db;
\q

# Restart backend
cd backend && mvn spring-boot:run
```

**Solution 2: Check Liquibase status**
```bash
cd backend
mvn liquibase:status
```

### Liquibase Lock Not Released

If the backend crashed during migration:

**Release the lock:**
```bash
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db

UPDATE databasechangeloglock SET locked = false, lockgranted = null, lockedby = null WHERE id = 1;
\q
```

Or use Maven:
```bash
cd backend
mvn liquibase:releaseLocks
```

## Frontend Issues

### Error: "Port 3000 already in use"

**Kill the process:**
```bash
lsof -ti:3000 | xargs kill -9
```

### Error: "Module not found" or "Cannot find module"

**Clean install:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### API calls failing with "Network Error"

**Check backend is running:**
```bash
curl http://localhost:8080/api/buildings
# Should return 401 Unauthorized (this is correct)
```

**Check browser console:**
- Look for CORS errors
- Verify the API URL in the network tab

## Podman Issues

### Podman command not found

**Install Podman:**
```bash
# macOS
brew install podman

# Initialize podman machine
podman machine init
podman machine start
```

### Containers won't start

**Check Podman machine status (macOS):**
```bash
podman machine list
podman machine start
```

**View detailed logs:**
```bash
podman-compose -f podman-compose.yml logs
```

**Restart everything:**
```bash
podman-compose -f podman-compose.yml restart
```

### Volume permission issues

**Remove volumes and start fresh:**
```bash
podman-compose -f podman-compose.yml down -v
podman volume prune
podman-compose -f podman-compose.yml up -d
```

### "Error: cannot clone: File exists"

This happens when volumes are in a bad state.

**Clean up:**
```bash
podman-compose -f podman-compose.yml down
podman volume rm postgres_data redis_data
podman-compose -f podman-compose.yml up -d
```

## Redis Issues

### Error: "Unable to connect to Redis"

**Check if Redis is running:**
```bash
podman ps | grep redis
```

**Test Redis connection:**
```bash
podman exec -it rented-house-redis redis-cli ping
# Should return: PONG
```

**Restart Redis:**
```bash
podman restart rented-house-redis
```

## Build Issues

### Maven build fails

**Clean and rebuild:**
```bash
cd backend
mvn clean install -DskipTests
```

**Update dependencies:**
```bash
mvn dependency:resolve
```

### "Cannot resolve dependency" errors

**Clear Maven cache:**
```bash
rm -rf ~/.m2/repository
mvn clean install
```

## Connection Issues with Database Tools

### DBeaver / DataGrip / pgAdmin can't connect

When using database tools, you need to:

1. **Enable "Show all databases"** in connection settings
2. **Or connect to postgres database first**, then switch to rented_house_db
3. **Or use these connection settings:**

```
Host: localhost
Port: 5432
Database: rented_house_db  (or leave empty and select after connecting)
User: postgres
Password: postgres
```

### "Database does not exist" in database tool

**Option 1: Connect to postgres database**
- Set Database field to: `postgres`
- Connect
- Then switch to `rented_house_db`

**Option 2: Create database first**
```bash
./create-db.sh
```

Then reconnect with Database: `rented_house_db`

## Performance Issues

### Application is slow

**Check resource usage:**
```bash
podman stats
```

**Increase Podman machine resources (macOS):**
```bash
podman machine stop
podman machine set --cpus 4 --memory 4096
podman machine start
```

### Redis cache not working

**Clear Redis cache:**
```bash
podman exec -it rented-house-redis redis-cli FLUSHALL
```

**Verify Redis is configured:**
Check `application.yml`:
```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379
```

## Quick Diagnostics

### Check all services

```bash
# Check container status
podman ps

# Check logs
podman logs rented-house-postgres
podman logs rented-house-redis

# Check database
podman exec -it rented-house-postgres psql -U postgres -l

# Check Redis
podman exec -it rented-house-redis redis-cli ping

# Test backend
curl http://localhost:8080/api/buildings

# Test frontend
curl http://localhost:3000
```

### Full reset (nuclear option)

This will delete all data and start fresh:

```bash
# Stop everything
podman-compose -f podman-compose.yml down -v

# Clean up
podman volume prune -f
podman system prune -f

# Start fresh
./start-local.sh

# Backend
cd backend && mvn clean spring-boot:run

# Frontend  
cd frontend && npm install && npm run dev
```

## Getting Help

If none of these solutions work:

1. **Check logs carefully:**
   - Backend: Look for stack traces in console
   - Database: `podman logs rented-house-postgres`
   - Frontend: Check browser console

2. **Verify versions:**
   ```bash
   java -version      # Should be 17+
   mvn -version       # Should be 3.6+
   node -version      # Should be 18+
   podman -version
   ```

3. **Check documentation:**
   - [LOCAL_SETUP.md](LOCAL_SETUP.md)
   - [LIQUIBASE.md](backend/LIQUIBASE.md)
   - [README.md](README.md)

4. **Common issues checklist:**
   - [ ] Podman is running
   - [ ] Containers are healthy
   - [ ] Database exists
   - [ ] Backend is running
   - [ ] Frontend is running
   - [ ] Correct ports (5432, 6379, 8080, 3000)
   - [ ] No port conflicts


