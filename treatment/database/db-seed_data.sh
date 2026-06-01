#!/bin/bash

if [ $# -lt 3 ]; then 
    echo "Usage: $0 <database_name> <username> <password> [<database hostname>] [<database port>] [<data folder]"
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
    SCRIPT_FOLDER="sampleData"
    declare -a arr=(
        "data_api_logs.sql"
        "data_audittrail.sql"
        "data_resource.sql"
        "data_organization.sql"
        "data__role_.sql"
        "data_permission.sql"
        "data__user_.sql"
        "data_user_role.sql"
        "data_userpreference.sql"
        "data_worktask.sql"
        "data_user_work.sql"
        "data_workcomment.sql"
        "data_therapy.sql"
        "data_courier.sql"
        "data_datavisibility.sql"
        "data_emaillogs.sql"
        "data_entityattributeextensiondefinition.sql"
        "data_attributeExtension.sql"
        "data_fieldlabel.sql"
        "data_notifications.sql"
        "data_patientInfo.sql"
        "data_sitelocation.sql"
        "data_shipment.sql"
        "data_therapy_site.sql"
        "data_therapyaccess.sql"
        "data_treatment.sql"
        "data__order_.sql"
        "data_drugproduct.sql"
        "data_sample.sql"
    )
    # load sample data.  Assuming data are separated into multiple files in the folder
    echo "Loading sample data to database $1 on host $HOST and port $PORT" 
    for entry in "${arr[@]}"
    do
        echo "Loading $entry"
        mysql -u $2 -p$3 -h$HOST -P$PORT $1 < $SCRIPT_FOLDER/$entry
        echo "Loaded $entry"
    done
    echo "Loading sample data completed"
else 
    SCRIPT_FOLDER=$6
    # load sample data.  Assuming data are separated into multiple files in the folder
    echo "Loading sample data to database $1 on host $HOST and port $PORT" 
    for entry in $SCRIPT_FOLDER/*.sql 
    do
        echo "Loading $entry"
        mysql -u $2 -p$3 -h$HOST -P$PORT $1 < $entry
        echo "Loaded $entry"
    done
    echo "Loading sample data completed"
fi

