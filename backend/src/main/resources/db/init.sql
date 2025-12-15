-- Initial database setup script
-- This script creates the database if it doesn't exist

-- Connect to the default postgres database
\c postgres

-- Create the database if it doesn't exist
SELECT 'CREATE DATABASE rented_house_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'rented_house_db')\gexec

-- Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE rented_house_db TO postgres;

-- Connect to the new database
\c rented_house_db

-- Create schema if needed
CREATE SCHEMA IF NOT EXISTS public;

-- Grant privileges on schema
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;


