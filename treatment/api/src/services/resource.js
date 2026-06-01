const db = require('../config/database');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const ResourceService = {



    getResourceByRole: function (roleid) {

        return new Promise((resolve, reject) => {

            let sql = '';

            if (roleid && roleid.length > 0) {

                sql = `SELECT r.resourceId, r.description, r.type
                , p.action
                FROM resource r
            LEFT JOIN permission p ON p.resourceId = r.resourceId AND p.roleId = '${roleid}';`;

            } else {

                sql = `SELECT r.resourceId, r.description, r.type
                , NULL AS action 
                FROM resource r;`;


            }

            db.query(sql, (error, result) => {
                if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                    reject(new Error('Error retrieving roles from database: ' + error.message));
                } else {
                    resolve(result);
                }
            });
        });
    },


    getResource: function (userId) {

        return new Promise((resolve, reject) => {


            const query = `
            SELECT rs.*, prioritized_actions.action
            FROM resource rs
            INNER JOIN (
                SELECT p.resourceId,
                    CASE
                        WHEN MAX(p.action = 'full') THEN 'full'
                        ELSE 'readonly'
                    END AS action
                FROM user u
                INNER JOIN user_role ur ON ur.userId = u.userId
                INNER JOIN permission p ON p.roleId = ur.roleId
                WHERE u.userId = ? 
                GROUP BY p.resourceId
            ) AS prioritized_actions ON rs.resourceId = prioritized_actions.resourceId ;  `;

            db.query(query, [userId], (error, result) => {
                if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                    reject(new Error('Error retrieving roles from database: ' + error.message));
                } else {
                    resolve(result);
                }
            });
        });
    }




};

module.exports = ResourceService;
