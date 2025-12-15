#!/bin/bash

echo "=========================================="
echo "Checking Database for Tenants"
echo "=========================================="
echo ""

echo "Connecting to PostgreSQL..."
echo ""

# Check all users in database
echo "1. All users in database:"
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db -c "SELECT id, first_name, last_name, email, role, status FROM users ORDER BY id;"

echo ""
echo "2. Tenants only (role = 'TENANT'):"
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db -c "SELECT id, first_name, last_name, email, role, status, created_at FROM users WHERE role = 'TENANT' ORDER BY id;"

echo ""
echo "3. Count by role:"
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db -c "SELECT role, COUNT(*) as count FROM users GROUP BY role;"

echo ""
echo "=========================================="

