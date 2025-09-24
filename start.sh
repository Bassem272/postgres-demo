#!/bin/bash

# Create postgres user if it doesn't exist
adduser -D postgres

# Initialize DB if it doesn't exist
if [ ! -f "/var/lib/postgresql/data/PG_VERSION" ]; then
    mkdir -p /var/lib/postgresql/data
    chown -R postgres:postgres /var/lib/postgresql/data
    su postgres -c "initdb -D /var/lib/postgresql/data"
fi

# Start Postgres as postgres user
su postgres -c "pg_ctl -D /var/lib/postgresql/data -l /var/lib/postgresql/data/logfile start"

# Wait a few seconds for Postgres to be ready
sleep 5

# Start Node.js app
node src/index.js
