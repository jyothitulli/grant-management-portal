#!/bin/sh
set -e

echo "Running database migrations..."
node src/config/migrate.js

echo "Seeding database..."
node src/config/seed.js

echo "Starting application..."
exec "$@"
