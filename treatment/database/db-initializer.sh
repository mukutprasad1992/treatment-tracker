#!/bin/bash

if [ $# -lt 3 ]; then 
    echo "Usage: $0 <database_name> <username> <password> [<database hostname>] [<database port>] [<script name>] [<seed data folder>]"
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

if [ -z "$7" ]; then 
    SCRIPT_FOLDER="sampleData"
else 
    SCRIPT_FOLDER=$7
fi

echo "Initializing database $1 with user $2 and password $3 on $HOST:$PORT"

mysql -u $2 -p$3 -h$HOST -P$PORT <<EOF
CREATE DATABASE IF NOT EXISTS \`$1\`;
EOF


./db-schema.sh $1 $2 $3 $HOST $PORT $SCRIPT 
./db-schema.sh $1 $2 $3 $HOST $PORT exampleViews.sql
./db-schema.sh $1 $2 $3 $HOST $PORT db-functions.sql 
./db-schema.sh $1 $2 $3 $HOST $PORT procedures.sql 
./db-schema.sh $1 $2 $3 $HOST $PORT db-audit_utils.sql 
./db-schema.sh $1 $2 $3 $HOST $PORT db-trigger_critical.sql 
#./db-schema.sh $1 $2 $3 $HOST $PORT db-triggers.sql
./db-seed_data.sh $1 $2 $3 $HOST $PORT 
# $SCRIPT_FOLDER
#./db-seed_data.sh $1 $2 $3 $HOST $PORT $SCRIPT_FOLDER
