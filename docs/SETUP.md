# Setup Instructions

## Quick Start with Docker (Full Stack)

### Prerequisites
- Docker Desktop installed and running
- At least 4GB RAM available for Docker

### Steps

1. **Start all services**
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port 5432
- Redis cache on port 6379
- Backend API on port 8080
- Frontend UI on port 3000

2. **Wait for services to be ready**
```bash
docker-compose logs -f
```

Wait until you see "Started RentedHouseManagementApplication" in the logs.

3. **Access the application**
Open your browser and navigate to: http://localhost:3000

4. **Create your first account**
- Click on "Register here"
- Fill in your details (use role: LANDLORD)
- Login with your credentials

5. **Stop services**
```bash
docker-compose down
```

6. **Stop and remove all data**
```bash
docker-compose down -v
```

---

## Local Development with Podman (Recommended for Development)

For detailed instructions on running PostgreSQL and Redis with Podman while developing locally, see **[LOCAL_SETUP.md](LOCAL_SETUP.md)**

### Quick Start
```bash
# Start databases with Podman
podman-compose -f podman-compose.yml up -d

# Terminal 1 - Backend
cd backend
mvn spring-boot:run

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Access the application at http://localhost:3000

---

## Local Development Setup

### Backend Setup

1. **Prerequisites**
- Java 17 or higher
- Maven 3.6+
- PostgreSQL 15
- Redis 7

2. **Install PostgreSQL**
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb rented_house_db
```

3. **Install Redis**
```bash
# macOS
brew install redis
brew services start redis
```

4. **Configure Backend**
Update `backend/src/main/resources/application.yml` if needed:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/rented_house_db
    username: postgres
    password: postgres
```

5. **Run Backend**
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend will be available at: http://localhost:8080/api

### Frontend Setup

1. **Prerequisites**
- Node.js 18+ and npm

2. **Install Dependencies**
```bash
cd frontend
npm install
```

3. **Start Development Server**
```bash
npm run dev
```

Frontend will be available at: http://localhost:3000

---

## Testing the Application

### 1. Register as Landlord
- Go to http://localhost:3000/register
- Fill in the form with your details
- Select role: LANDLORD
- Click Register

### 2. Create a Building
- After login, you'll see the Dashboard
- Click "Add Building"
- Fill in building details:
  - Name: "Sunrise Apartments"
  - Address: "123 Main Street"
  - City: "Mumbai"
  - State: "Maharashtra"
  - Pincode: "400001"
  - Total Floors: 5
- Click Create

### 3. Add Floors
- Go to Buildings page
- Click on your building
- Click "Add Floor"
- Add floors 1-5

### 4. Add Houses
- While viewing a building
- Click "Add House"
- Fill in house details:
  - House Number: "101"
  - House Name: "2 BHK Premium"
  - House Type: "TWO_BHK"
  - Number of Rooms: 2
  - Rent Amount: 25000
  - etc.

---

## API Testing with Postman/cURL

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phoneNumber": "9876543210",
    "role": "LANDLORD"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Save the token from the response and use it in subsequent requests:

### Create Building
```bash
curl -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Sunrise Apartments",
    "address": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 5,
    "status": "ACTIVE"
  }'
```

---

## Troubleshooting

### Backend Issues

**Issue: Port 8080 already in use**
```bash
# Find and kill the process using port 8080
lsof -ti:8080 | xargs kill -9
```

**Issue: Cannot connect to PostgreSQL**
- Check if PostgreSQL is running: `brew services list`
- Verify connection: `psql -U postgres -d rented_house_db`

**Issue: Cannot connect to Redis**
- Check if Redis is running: `brew services list`
- Test connection: `redis-cli ping` (should return PONG)

### Frontend Issues

**Issue: Port 3000 already in use**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Issue: Module not found errors**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Docker Issues

**Issue: Containers not starting**
```bash
# Check logs
docker-compose logs

# Restart services
docker-compose restart
```

**Issue: Database connection refused**
```bash
# Wait for database to be ready
docker-compose logs postgres

# Check if database is healthy
docker-compose ps
```

---

## Default Credentials

No default credentials are provided. You need to register a new account.

---

## Environment Configuration

### Development
- Backend: http://localhost:8080
- Frontend: http://localhost:3000
- Database: localhost:5432
- Redis: localhost:6379

### Production
Update the following in your production environment:
1. Change JWT secret in application.yml
2. Use strong database passwords
3. Configure proper CORS origins
4. Set up SSL/HTTPS
5. Configure proper file storage (e.g., AWS S3)

---

## Database Management

### Access Database
```bash
# Using Docker
docker exec -it rented-house-postgres psql -U postgres -d rented_house_db

# Local installation
psql -U postgres -d rented_house_db
```

### View Tables
```sql
\dt
```

### Check Users
```sql
SELECT * FROM users;
```

### Reset Database
```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;
```

---

## Performance Optimization

### Redis Caching
The application uses Redis for caching:
- Building lists
- Floor lists
- House lists

Cache TTL is set to 1 hour by default. Modify in `application.yml`:
```yaml
cache:
  ttl: 3600
```

### Database Indexing
Consider adding indexes for frequently queried columns:
```sql
CREATE INDEX idx_buildings_landlord ON buildings(landlord_id);
CREATE INDEX idx_floors_building ON floors(building_id);
CREATE INDEX idx_houses_floor ON houses(floor_id);
CREATE INDEX idx_houses_tenant ON houses(tenant_id);
```

---

## Next Steps

1. ✅ Set up the application
2. ✅ Create your landlord account
3. ✅ Add your first building
4. 📋 Add floors to your building
5. 📋 Add houses/rooms
6. 📋 Register tenants
7. 📋 Assign tenants to houses
8. 📋 Upload documents

---

## Need Help?

- Check the main README.md for detailed documentation
- Review the API documentation section
- Check logs: `docker-compose logs -f`
- Raise an issue on GitHub

Happy House Managing! 🏠

