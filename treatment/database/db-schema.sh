#!/bin/bash

if [ $# -lt 3 ]; then 
    echo "Usage: $0 <database_name> <username> <password> [<database hostname>] [<database port>] [<script name>]"
    exit 1
fi

if [ -z "$4" ]; then 
    HOST="localhost"
else 
    HOST=$4
fi

if [ -z "$5" ]; then 
    PORT="3306"
else
    PORT=$5
fi

if [ -z "$6" ]; then
    SCRIPT="treatment.sql"
else 
    SCRIPT=$6
fi

# create a database schema
echo "Creating database schema..."
mysql -u$2 -p$3 -h$HOST -P$PORT -D$1 < $SCRIPT
echo "Database schema created successfully."
exit 0



