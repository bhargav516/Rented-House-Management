# Rented House Management System

A comprehensive full-stack application for managing rented properties with features for landlords and tenants.

## Features

### For Landlords
- **Building Management**: Create and manage multiple buildings
- **Floor Management**: Organize properties by floors
- **House Management**: Add and manage rental units with details like rent, amenities, etc.
- **Tenant Management**: Assign and manage tenants
- **Document Storage**: Secure storage for important documents (Aadhar cards, etc.)
- **Dashboard**: Overview of all properties, occupancy rates, and statistics

### Technology Stack

#### Backend
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: PostgreSQL
- **Caching**: Redis
- **Security**: Spring Security with JWT authentication
- **Database Migration**: Liquibase
- **File Storage**: Local file system
- **Build Tool**: Maven

#### Frontend
- **Framework**: React 18
- **UI Library**: Material-UI (MUI) v5
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Notifications**: Notistack
- **Build Tool**: Vite

#### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15
- **Cache**: Redis 7

## Architecture

```
Building (Main)
  └── Floor
      └── House
          └── User (Tenant)
```

### Key Design Decisions
- **Role-based Access**: Landlords can onboard rooms and assign tenants
- **Hierarchical Structure**: Buildings contain floors, floors contain houses
- **Document Management**: Secure file storage for identity documents
- **Caching Strategy**: Redis for improved performance
- **Responsive Design**: Mobile and desktop compatible UI

## 📚 Documentation

Comprehensive documentation is available in the [`/docs`](./docs) folder:

- **[Documentation Index](./docs/INDEX.md)** - Complete documentation catalog
- **[Local Setup Guide](./docs/LOCAL_SETUP.md)** - Detailed setup instructions
- **[Feature Guide](./docs/FEATURE_GUIDE.md)** - Complete feature documentation
- **[Troubleshooting](./docs/TROUBLESHOOTING.md)** - Common issues and solutions
- **[API Testing](./docs/API_TEST.md)** - API testing documentation

### Quick Links by Topic

**Setup & Configuration:**
- [Local Setup](./docs/LOCAL_SETUP.md) | [Setup Guide](./docs/SETUP.md) | [Run & Test](./docs/RUN_AND_TEST.md)

**Features:**
- [Rent Management](./docs/RENT_MANAGEMENT_FEATURE.md) | [Tenant Settlement](./docs/TENANT_SETTLEMENT_FEATURE.md) | [Document Upload](./docs/TENANT_DOCUMENT_UPLOAD_FEATURE.md)

**Bug Fixes & Issues:**
- [Troubleshooting Guide](./docs/TROUBLESHOOTING.md) | [All Fixes](./docs) (see FIX_*.md files)

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Java 17 (for local development)
- Node.js 18+ (for local development)
- Maven (for local development)

### Quick Start with Docker

1. **Clone the repository**
```bash
git clone <repository-url>
cd RentedHouseManagement
```

2. **Start all services**
```bash
# Using the quick start script
./scripts/START_APP.sh

# Or using docker-compose directly
docker-compose up -d
```

3. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- PostgreSQL: localhost:5432
- Redis: localhost:6379

> 💡 **Tip**: See [`/scripts`](./scripts) folder for all available utility scripts including startup, testing, and maintenance scripts.

### Local Development Setup

#### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Update application.yml** (if needed)
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/rented_house_db
    username: postgres
    password: postgres
```

3. **Run the application**
```bash
mvn spring-boot:run
```

The backend will start on http://localhost:8080

#### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

The frontend will start on http://localhost:3000

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Building Endpoints
- `GET /api/buildings` - Get all buildings
- `GET /api/buildings/{id}` - Get building by ID
- `GET /api/buildings/landlord/{landlordId}` - Get buildings by landlord
- `POST /api/buildings` - Create new building (Landlord only)
- `PUT /api/buildings/{id}` - Update building (Landlord only)
- `DELETE /api/buildings/{id}` - Delete building (Landlord only)

### Floor Endpoints
- `GET /api/floors/{id}` - Get floor by ID
- `GET /api/floors/building/{buildingId}` - Get floors by building
- `POST /api/floors` - Create new floor (Landlord only)
- `PUT /api/floors/{id}` - Update floor (Landlord only)
- `DELETE /api/floors/{id}` - Delete floor (Landlord only)

### House Endpoints
- `GET /api/houses/{id}` - Get house by ID
- `GET /api/houses/floor/{floorId}` - Get houses by floor
- `GET /api/houses/building/{buildingId}` - Get houses by building
- `GET /api/houses/landlord/{landlordId}` - Get houses by landlord
- `POST /api/houses` - Create new house (Landlord only)
- `PUT /api/houses/{id}` - Update house (Landlord only)
- `DELETE /api/houses/{id}` - Delete house (Landlord only)
- `POST /api/houses/assign-tenant` - Assign tenant to house (Landlord only)
- `POST /api/houses/{id}/remove-tenant` - Remove tenant from house (Landlord only)

### File Endpoints
- `POST /api/files/upload` - Upload document
- `GET /api/files/download` - Download document

## Database Schema

### Main Tables
- **users** - User information (landlords and tenants)
- **buildings** - Building information
- **floors** - Floor information
- **houses** - House/room details
- **documents** - Document metadata and file paths

## Security

- JWT-based authentication
- Role-based access control (LANDLORD, TENANT, ADMIN)
- Password encryption using BCrypt
- Secure file storage
- CORS configuration for frontend-backend communication

## Environment Variables

### Backend
- `SPRING_DATASOURCE_URL` - PostgreSQL connection URL
- `SPRING_DATASOURCE_USERNAME` - Database username
- `SPRING_DATASOURCE_PASSWORD` - Database password
- `SPRING_DATA_REDIS_HOST` - Redis host
- `SPRING_DATA_REDIS_PORT` - Redis port
- `JWT_SECRET` - JWT signing secret key
- `FILE_UPLOAD_DIR` - File storage directory

### Frontend
- `VITE_API_URL` - Backend API URL

## Future Enhancements

### Planned Features
1. **Tenant Portal**: Self-service portal for tenants
2. **Payment Management**: Track rent payments and due dates
3. **Maintenance Requests**: Ticket system for maintenance issues
4. **Notifications**: Email/SMS notifications for important events
5. **Reports**: Generate occupancy and financial reports
6. **Expense Tracking**: Track property-related expenses
7. **Lease Management**: Digital lease agreements
8. **Analytics Dashboard**: Advanced analytics and insights

## Database Migrations

This project uses **Liquibase** for database version control. All database changes are tracked and versioned.

### Key Features
- **Version Control**: All schema changes are tracked in version control
- **Rollback Support**: Easy rollback to previous database states
- **Automatic Migration**: Migrations run automatically on application startup
- **Environment Consistency**: Same database structure across all environments

### Documentation
See [LIQUIBASE.md](backend/LIQUIBASE.md) for detailed information on:
- Adding new changesets
- Rolling back changes
- Best practices
- Troubleshooting

### Quick Commands
```bash
# View migration status
mvn liquibase:status

# Generate SQL without executing
mvn liquibase:updateSQL

# Rollback last changeset
mvn liquibase:rollback -Dliquibase.rollbackCount=1
```

## 🛠️ Utility Scripts

The project includes helpful scripts in the [`/scripts`](./scripts) folder:

```bash
# Start local development environment
./scripts/start-local.sh

# Stop local environment
./scripts/stop-local.sh

# Restart backend only
./scripts/restart-backend.sh

# Run all API tests
./scripts/test-api.sh

# Test complete workflow
./scripts/test-complete-workflow.sh
```

See the [Scripts README](./scripts/README.md) for complete documentation.

## Contributing

Please read CONTRIBUTING.md for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@example.com or create an issue in the repository.

