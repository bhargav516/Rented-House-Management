#!/bin/bash

echo "=========================================="
echo "Update House Rent Values"
echo "=========================================="
echo ""
echo "This will set base_rent and maintenance_charge for your houses."
echo ""
echo "Current houses:"
podman exec -i rented-house-postgres psql -U postgres -d rented_house_db <<EOF
SELECT house_number, house_name, base_rent, maintenance_charge 
FROM houses 
ORDER BY id;
EOF

echo ""
read -p "Do you want to update the rent values? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo ""
    echo "Updating rent values..."
    podman exec -i rented-house-postgres psql -U postgres -d rented_house_db < update-house-rent-values.sql
    echo ""
    echo "✅ Update completed!"
    echo ""
    echo "Next step: Regenerate rent for November 2025"
    echo "1. Clear the current rent records (they have wrong values)"
    echo "2. Click 'Generate Rent' again in the UI"
else
    echo ""
    echo "Update cancelled."
fi

