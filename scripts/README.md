# Scripts Directory

This folder contains all shell scripts and SQL migration files for the Rented House Management System.

## 📂 Directory Contents

### 🚀 Startup & Management Scripts

#### `START_APP.sh`
**Purpose**: Quick start script for the entire application  
**Usage**:
```bash
./scripts/START_APP.sh
```
**Description**: Starts all required services (backend, frontend, database, Redis)  
**Prerequisites**: Docker and Docker Compose installed

---

#### `start-local.sh`
**Purpose**: Start local development environment  
**Usage**:
```bash
./scripts/start-local.sh
```
**Description**: Starts PostgreSQL and Redis containers for local development  
**Note**: Backend and frontend run separately in development mode

---

#### `stop-local.sh`
**Purpose**: Stop local development environment  
**Usage**:
```bash
./scripts/stop-local.sh
```
**Description**: Stops all running Docker containers for the project

---

#### `restart-backend.sh`
**Purpose**: Quick restart of the backend service  
**Usage**:
```bash
./scripts/restart-backend.sh
```
**Description**: Kills the running backend process and restarts it  
**Use Case**: After making backend code changes during development

---

### 🗄️ Database Scripts

#### `create-db.sh`
**Purpose**: Initialize the PostgreSQL database  
**Usage**:
```bash
./scripts/create-db.sh
```
**Description**: Creates the database and required tables  
**Note**: Run this once during initial setup

---

#### `check-database-tenants.sh`
**Purpose**: Verify tenant records in the database  
**Usage**:
```bash
./scripts/check-database-tenants.sh
```
**Description**: Queries and displays all tenant records  
**Use Case**: Debugging tenant-related issues

---

### 💰 Rent Management Scripts

#### `run-rent-migration.sh`
**Purpose**: Migrate rent data structure  
**Usage**:
```bash
./scripts/run-rent-migration.sh
```
**Description**: Executes SQL migration for rent schema changes  
**Related Files**: Uses SQL migration files  
**Use Case**: One-time migration when upgrading rent system

---

#### `run-update-house-rents.sh`
**Purpose**: Update house rent values  
**Usage**:
```bash
./scripts/run-update-house-rents.sh
```
**Description**: Updates base rent and maintenance charges for existing houses  
**Use Case**: Bulk update of rent values

---

### 🧪 Testing Scripts

#### `test-api.sh`
**Purpose**: Test all API endpoints  
**Usage**:
```bash
./scripts/test-api.sh
```
**Description**: Comprehensive API testing script using curl  
**Tests**: Authentication, Buildings, Floors, Houses, Tenants

---

#### `test-complete-workflow.sh`
**Purpose**: End-to-end workflow testing  
**Usage**:
```bash
./scripts/test-complete-workflow.sh
```
**Description**: Tests the complete user workflow from registration to tenant assignment  
**Covers**:
- User registration and login
- Building creation
- Floor creation
- House creation
- Tenant assignment

---

#### `test-fetch-buildings.sh`
**Purpose**: Test building fetch functionality  
**Usage**:
```bash
./scripts/test-fetch-buildings.sh
```
**Description**: Specifically tests building retrieval endpoints  
**Use Case**: Debugging building fetch issues

---

#### `test-tenants-api.sh`
**Purpose**: Test tenant management endpoints  
**Usage**:
```bash
./scripts/test-tenants-api.sh
```
**Description**: Tests tenant CRUD operations and listing  
**Tests**:
- Get all tenants
- Get tenant by ID
- Update tenant status
- Tenant filtering

---

#### `test-settlement-feature.sh`
**Purpose**: Test tenant settlement calculations  
**Usage**:
```bash
./scripts/test-settlement-feature.sh
```
**Description**: Tests the tenant move-out settlement feature  
**Tests**:
- Settlement calculation
- Prorated rent calculation
- Arrears calculation
- Final payment processing

---

## 🔧 Common Usage Patterns

### First Time Setup
```bash
# 1. Start local environment
./scripts/start-local.sh

# 2. Create database
./scripts/create-db.sh

# 3. Start application
./scripts/START_APP.sh
```

### Development Workflow
```bash
# Start services
./scripts/start-local.sh

# Make code changes...

# Restart backend
./scripts/restart-backend.sh

# Test changes
./scripts/test-api.sh
```

### Testing
```bash
# Test complete workflow
./scripts/test-complete-workflow.sh

# Test specific features
./scripts/test-tenants-api.sh
./scripts/test-settlement-feature.sh
```

### Shutdown
```bash
./scripts/stop-local.sh
```

---

## 📝 Script Conventions

### File Naming
- **Action-based**: `verb-noun.sh` (e.g., `create-db.sh`, `restart-backend.sh`)
- **Testing**: `test-*.sh` for all test scripts
- **Management**: `start-*.sh`, `stop-*.sh`, `run-*.sh`

### Permissions
All scripts are executable. If a script is not executable, run:
```bash
chmod +x scripts/<script-name>.sh
```

### Running Scripts

#### From Root Directory (Recommended)
```bash
./scripts/<script-name>.sh
```

#### From Scripts Directory
```bash
cd scripts
./<script-name>.sh
```

---

## 🔍 Troubleshooting

### Script Not Found
```bash
# Make sure you're in the project root
cd /path/to/RentedHouseManagement

# Or use absolute path
./scripts/start-local.sh
```

### Permission Denied
```bash
# Make script executable
chmod +x scripts/<script-name>.sh
```

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Restart local environment
./scripts/stop-local.sh
./scripts/start-local.sh
```

### Backend Won't Start
```bash
# Check if port 8080 is already in use
lsof -i :8080

# Kill existing process
./scripts/restart-backend.sh
```

---

## 📚 Related Documentation

For more detailed information, see:
- [Local Setup Guide](../docs/LOCAL_SETUP.md)
- [Run & Test Guide](../docs/RUN_AND_TEST.md)
- [Troubleshooting Guide](../docs/TROUBLESHOOTING.md)
- [API Testing](../docs/API_TEST.md)

---

## 🔒 Security Notes

### Environment Variables
Some scripts may require environment variables:
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - JWT signing secret
- `REDIS_PASSWORD` - Redis password (if configured)

### Database Credentials
Default credentials in scripts are for **local development only**:
- Username: `postgres`
- Password: `postgres`
- Database: `rented_house_db`

**⚠️ Never commit production credentials to version control!**

---

## 💡 Tips

1. **Always run from project root**: Most scripts assume they're run from the project root directory
2. **Check logs**: If a script fails, check the application logs in `backend-startup.log`
3. **Test after changes**: Run `test-complete-workflow.sh` after making significant changes
4. **Use restart-backend.sh**: Faster than stopping and starting the entire environment
5. **Sequential execution**: Some migrations need to run in order; check the migration documentation

---

## 🤝 Contributing

When adding new scripts:
1. Follow the naming conventions above
2. Add documentation to this README
3. Include usage examples
4. Add error handling
5. Make scripts idempotent when possible
6. Test on a fresh environment

### Script Template
```bash
#!/bin/bash

# Script Name: your-script.sh
# Purpose: Brief description
# Usage: ./scripts/your-script.sh [options]

set -e  # Exit on error

# Your script logic here
echo "Starting operation..."

# Error handling
if [ $? -eq 0 ]; then
  echo "✓ Operation completed successfully"
else
  echo "✗ Operation failed"
  exit 1
fi
```

---

## 📊 Script Dependency Graph

```
START_APP.sh
  └── start-local.sh
      └── create-db.sh

test-complete-workflow.sh
  ├── test-api.sh
  ├── test-tenants-api.sh
  └── test-settlement-feature.sh

restart-backend.sh
  (independent)

run-rent-migration.sh
  └── Requires: migrate-rent-data.sql

run-update-house-rents.sh
  └── Requires: update-house-rent-values.sql
```

---

## 📅 Maintenance

**Last Updated**: December 12, 2025  
**Total Scripts**: 13  
**Status**: ✅ All scripts tested and working

---

## ⚡ Quick Reference

| Task | Script |
|------|--------|
| Start everything | `START_APP.sh` |
| Start dev environment | `start-local.sh` |
| Stop environment | `stop-local.sh` |
| Restart backend | `restart-backend.sh` |
| Test APIs | `test-api.sh` |
| Test workflow | `test-complete-workflow.sh` |
| Check database | `check-database-tenants.sh` |
| Initialize DB | `create-db.sh` |

