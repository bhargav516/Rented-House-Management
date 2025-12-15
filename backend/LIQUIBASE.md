# Liquibase Database Migration Guide

This project uses Liquibase for database schema version control and migrations.

## Overview

Liquibase manages database changes through "changesets" - atomic units of database changes that can be applied and rolled back.

### Structure

```
backend/src/main/resources/db/
├── changelog/
│   ├── db.changelog-master.yaml          # Main changelog file
│   └── changes/
│       ├── 001-create-users-table.yaml
│       ├── 002-create-buildings-table.yaml
│       ├── 003-create-floors-table.yaml
│       ├── 004-create-houses-table.yaml
│       ├── 005-create-documents-table.yaml
│       └── 006-create-indexes.yaml
```

## Configuration

In `application.yml`:

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate  # Changed from 'update' to 'validate'
  
  liquibase:
    enabled: true
    change-log: classpath:db/changelog/db.changelog-master.yaml
    default-schema: public
```

## Existing Changesets

### 001 - Users Table
Creates the users table with:
- Basic user information (name, email, phone)
- Role and status management
- Aadhar document support
- Timestamps

### 002 - Buildings Table
Creates the buildings table with:
- Building details (name, address, location)
- Landlord relationship (foreign key to users)
- Status management
- Timestamps

### 003 - Floors Table
Creates the floors table with:
- Floor number and name
- Building relationship
- Unique constraint on building_id + floor_number
- Timestamps

### 004 - Houses Table
Creates the houses table with:
- House details (number, name, type)
- Room and amenity information
- Rent and deposit amounts
- Floor and tenant relationships
- Occupancy tracking
- Unique constraint on floor_id + house_number
- Timestamps

### 005 - Documents Table
Creates the documents table with:
- File metadata (name, path, type, size)
- Document type classification
- User and optional house relationships
- Upload timestamp

### 006 - Indexes
Creates performance indexes on:
- User email, role, status
- Building landlord, city
- Floor building
- House floor, tenant, occupancy
- Document user, house, type

## Adding New Changes

### Step 1: Create a New Changeset File

Create a new file in `db/changelog/changes/` with naming convention:
```
00X-description-of-change.yaml
```

Example: `007-add-payment-table.yaml`

### Step 2: Write the Changeset

```yaml
databaseChangeLog:
  - changeSet:
      id: 007-add-payment-table
      author: your-name
      changes:
        - createTable:
            tableName: payments
            columns:
              - column:
                  name: id
                  type: bigint
                  autoIncrement: true
                  constraints:
                    primaryKey: true
              - column:
                  name: amount
                  type: decimal(10,2)
                  constraints:
                    nullable: false
              # ... more columns
      rollback:
        - dropTable:
            tableName: payments
```

### Step 3: Add to Master Changelog

Update `db.changelog-master.yaml`:

```yaml
databaseChangeLog:
  # ... existing includes
  - include:
      file: db/changelog/changes/007-add-payment-table.yaml
```

### Step 4: Test the Migration

```bash
# Start the application - Liquibase will run automatically
mvn spring-boot:run

# Or run Liquibase specifically
mvn liquibase:update
```

## Common Liquibase Operations

### View Changelog Status
```bash
mvn liquibase:status
```

### Generate SQL (without executing)
```bash
mvn liquibase:updateSQL
```

### Rollback Last Changeset
```bash
mvn liquibase:rollback -Dliquibase.rollbackCount=1
```

### Rollback to Specific Tag
```bash
mvn liquibase:rollback -Dliquibase.rollbackTag=version-1.0
```

### Clear Checksums (if needed)
```bash
mvn liquibase:clearCheckSums
```

## Changeset Types

### Create Table
```yaml
- createTable:
    tableName: table_name
    columns:
      - column:
          name: column_name
          type: varchar(255)
          constraints:
            nullable: false
```

### Add Column
```yaml
- addColumn:
    tableName: users
    columns:
      - column:
          name: middle_name
          type: varchar(100)
```

### Modify Column
```yaml
- modifyDataType:
    tableName: users
    columnName: phone_number
    newDataType: varchar(30)
```

### Add Foreign Key
```yaml
- addForeignKeyConstraint:
    baseTableName: houses
    baseColumnNames: landlord_id
    constraintName: fk_houses_landlord
    referencedTableName: users
    referencedColumnNames: id
```

### Create Index
```yaml
- createIndex:
    tableName: users
    indexName: idx_users_created_at
    columns:
      - column:
          name: created_at
```

### Add Unique Constraint
```yaml
- addUniqueConstraint:
    tableName: users
    columnNames: email
    constraintName: uk_users_email
```

### Insert Data
```yaml
- insert:
    tableName: users
    columns:
      - column:
          name: first_name
          value: Admin
      - column:
          name: last_name
          value: User
      - column:
          name: email
          value: admin@example.com
```

### Update Data
```yaml
- update:
    tableName: users
    columns:
      - column:
          name: status
          value: ACTIVE
    where: role = 'ADMIN'
```

### Drop Table
```yaml
- dropTable:
    tableName: old_table
```

## Liquibase Tables

Liquibase creates two tracking tables:

1. **DATABASECHANGELOG** - Records all executed changesets
2. **DATABASECHANGELOGLOCK** - Prevents concurrent migrations

You can query these tables:

```sql
SELECT * FROM databasechangelog ORDER BY dateexecuted DESC;
SELECT * FROM databasechangeloglock;
```

## Best Practices

### 1. Never Modify Existing Changesets
Once a changeset has been deployed, never modify it. Create a new changeset instead.

❌ **Don't do this:**
```yaml
# Modifying 001-create-users-table.yaml after deployment
- addColumn:
    tableName: users
    columns:
      - column:
          name: middle_name
          type: varchar(100)
```

✅ **Do this instead:**
```yaml
# Create 007-add-middle-name-to-users.yaml
- addColumn:
    tableName: users
    columns:
      - column:
          name: middle_name
          type: varchar(100)
```

### 2. Use Meaningful IDs
Use descriptive IDs that include a sequence number:
```yaml
id: 001-create-users-table  # Good
id: create-users            # Bad - no sequence
id: changeset1              # Bad - not descriptive
```

### 3. Always Provide Rollback
Always provide rollback logic when possible:
```yaml
changes:
  - createTable:
      tableName: payments
rollback:
  - dropTable:
      tableName: payments
```

### 4. Use Preconditions
Add preconditions to prevent accidental execution:
```yaml
- changeSet:
    id: 007-add-column
    author: dev
    preConditions:
      - onFail: MARK_RAN
      - not:
          - columnExists:
              tableName: users
              columnName: middle_name
    changes:
      - addColumn:
          tableName: users
          columns:
            - column:
                name: middle_name
                type: varchar(100)
```

### 5. Test Locally First
Always test migrations locally before deploying:
```bash
# 1. Start with clean database
podman-compose -f podman-compose.yml down -v
podman-compose -f podman-compose.yml up -d

# 2. Run application
mvn spring-boot:run

# 3. Verify changes
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db
\dt  -- List tables
```

### 6. Use Contexts for Environment-Specific Changes
```yaml
- changeSet:
    id: 008-insert-test-data
    author: dev
    context: test
    changes:
      - insert:
          tableName: users
          columns:
            - column:
                name: email
                value: test@example.com
```

Then run with:
```bash
mvn spring-boot:run -Dspring.liquibase.contexts=test
```

## Troubleshooting

### Checksum Validation Failed
This happens when a changeset is modified after execution.

**Solution:**
```bash
# Option 1: Clear checksums (use with caution)
mvn liquibase:clearCheckSums

# Option 2: Mark changeset as run
mvn liquibase:changelogSync
```

### Liquibase Lock Not Released
If application crashes during migration, lock might not be released.

**Solution:**
```sql
-- Connect to database
UPDATE databasechangeloglock SET locked = false, lockgranted = null, lockedby = null;
```

Or use Liquibase command:
```bash
mvn liquibase:releaseLocks
```

### Migration Fails Midway
If a migration fails, Liquibase may mark it as failed in the changelog.

**Solution:**
1. Fix the issue in the changeset
2. Delete the failed entry from databasechangelog:
```sql
DELETE FROM databasechangelog WHERE id = 'your-changeset-id';
```
3. Rerun the application

## Example: Adding a New Feature

Let's say we want to add a payment tracking feature.

### Step 1: Create the changeset file

`db/changelog/changes/007-add-payment-tracking.yaml`:

```yaml
databaseChangeLog:
  - changeSet:
      id: 007-create-payments-table
      author: dev-team
      changes:
        - createTable:
            tableName: payments
            columns:
              - column:
                  name: id
                  type: bigint
                  autoIncrement: true
                  constraints:
                    primaryKey: true
              - column:
                  name: house_id
                  type: bigint
                  constraints:
                    nullable: false
                    foreignKeyName: fk_payments_house
                    references: houses(id)
              - column:
                  name: tenant_id
                  type: bigint
                  constraints:
                    nullable: false
                    foreignKeyName: fk_payments_tenant
                    references: users(id)
              - column:
                  name: amount
                  type: decimal(10,2)
                  constraints:
                    nullable: false
              - column:
                  name: payment_date
                  type: date
                  constraints:
                    nullable: false
              - column:
                  name: payment_method
                  type: varchar(50)
              - column:
                  name: status
                  type: varchar(20)
                  constraints:
                    nullable: false
              - column:
                  name: transaction_id
                  type: varchar(100)
              - column:
                  name: created_at
                  type: timestamp
                  defaultValueComputed: CURRENT_TIMESTAMP
        - createIndex:
            tableName: payments
            indexName: idx_payments_house
            columns:
              - column:
                  name: house_id
        - createIndex:
            tableName: payments
            indexName: idx_payments_tenant
            columns:
              - column:
                  name: tenant_id
        - createIndex:
            tableName: payments
            indexName: idx_payments_date
            columns:
              - column:
                  name: payment_date
      rollback:
        - dropTable:
            tableName: payments
```

### Step 2: Update master changelog

```yaml
databaseChangeLog:
  # ... existing includes
  - include:
      file: db/changelog/changes/007-add-payment-tracking.yaml
```

### Step 3: Run and verify

```bash
mvn spring-boot:run
```

Check logs for:
```
Liquibase: Update has been successful.
```

## References

- [Liquibase Documentation](https://docs.liquibase.com/)
- [Liquibase with Spring Boot](https://docs.spring.io/spring-boot/docs/current/reference/html/howto.html#howto.data-initialization.migration-tool.liquibase)
- [Liquibase Best Practices](https://www.liquibase.org/get-started/best-practices)


