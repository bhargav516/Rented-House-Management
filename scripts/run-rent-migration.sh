#!/bin/bash

echo "=========================================="
echo "Migrating Rent Data"
echo "=========================================="
echo ""
echo "This script will:"
echo "1. Copy rent_amount to base_rent for all houses"
echo "2. Set maintenance_charge to 0 where null"
echo "3. Show you the results"
echo ""
read -p "Do you want to proceed? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo ""
    echo "Running migration..."
    echo ""
    
    podman exec -i rented-house-postgres psql -U postgres -d rented_house_db < migrate-rent-data.sql
    
    echo ""
    echo "✅ Migration completed!"
    echo ""
    echo "Next steps:"
    echo "1. Restart your backend if it's running"
    echo "2. Refresh your frontend to see the updated rent values"
    echo ""
else
    echo ""
    echo "Migration cancelled."
    echo ""
fi

