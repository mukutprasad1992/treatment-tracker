const db = require('../config/database');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const roleService = {

    getAllRoles: async function (filter) {
        try {
            const paging = filter.nolimit ? `` : await getRolesWithPaging(filter);

            // Get Data
            const data = await new Promise((resolve, reject) => {
                const sql = `SELECT * FROM role  ${paging} ;`;
                db.query(sql, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving roles from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            const processedRoles = await getFilteredRoles(data, filter.loginUser.userId);

            if (filter.nolimit) {
                return processedRoles;
            }

            // Get Total Count 
            const totalcount = filter.totalcount === -1 ? await getRoleCount() : filter.totalcount;

            const result = {
                totalcount: totalcount,
                data: processedRoles
            }
            return result;
        }
        catch (error) {
            logger.error(
                `An error occurred while retrieving all role, error: ${error.message}`
              );
            throw error;
        }
    },
    getRole: async function (roleId) {
        try {
            const roleResult = await new Promise((resolve, reject) => {

                const sql = ` SELECT roleId, description, lastUpdateAt FROM role WHERE roleId = ? ;`;
                db.query(sql, [roleId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving roles from database: ' + error.message));
                    }
                    else {
                        resolve(result);
                    }
                });
            });

            return roleResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving role, error: ${error.message}`
              );
            throw error;
        }
    },
    getRolesByUser: async function (userId) {
        try {
            const roles = await new Promise((resolve, reject) => {

                const sql = ` SELECT r.roleId 
                                FROM user_role ur
                                    INNER JOIN role r ON r.roleId = ur.roleId 
                                WHERE ur.userId = ? ;`;
                db.query(sql, [userId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving roles from database: ' + error.message));
                    }
                    else {
                        resolve(result);
                    }
                });
            });

            return roles;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving role by user id: ${userId}, error: ${error.message}`
              );
            throw error;
        }
    },

    AddRoles: async function (roleData) {
        try {
            const { roleId, description, permission } = roleData;

            // Filter out permissions
            const PermissionDetails = permission.filter(item => item.action !== 'none');

            const result = await new Promise((resolve, reject) => {

                const roleInsertSql = `INSERT INTO role (roleId, description, lastUpdateAt) VALUES (?, ?, NOW())`;

                db.query(roleInsertSql, [roleId, description], async (roleInsertError, roleInsertResult) => {
                    if (roleInsertError) {
                        reject(new Error('Error adding role to database: ' + roleInsertError.message));
                    } else {
                        try {
                            const permissions = PermissionDetails.map(item => [roleId, item.resourceId, item.action]);
                            await this.SavePermissions(roleId, permissions);
                            resolve(roleInsertResult);
                        } catch (error) {
                            reject(new Error('Failed to save permissions: ' + error.message));
                        }
                    }
                });
            });

            return result;

        }
        catch (error) {
            logger.error(
                `An error occurred while save roles, error: ${error.message}`
              );
            throw error;
        }
    },

    GetRoleByRoleId: function (roleId) {
        return new Promise((resolve, reject) => {
            const roleSelectSql = `SELECT roleId, description, lastUpdateAt FROM role WHERE roleId = ?`;

            db.query(roleSelectSql, [roleId], (roleSelectError, roleSelectResult) => {
                if (roleSelectError) {
                    reject(new Error('Error fetching role from database: ' + roleSelectError.message));
                } else if (roleSelectResult.length === 0) {
                    reject(new Error('No role found with the provided roleId'));
                } else {

                    const role = roleSelectResult[0];
                    const permissionSelectSql = `SELECT r.*, p.action FROM resource r LEFT JOIN permission p ON p.resourceId = r.resourceId AND p.roleId = ?`;


                    db.query(permissionSelectSql, [roleId], (permissionSelectError, permissionSelectResult) => {
                        if (permissionSelectError) {
                            reject(new Error('Error fetching permissions from database: ' + permissionSelectError.message));
                        } else {
                            role.permissions = permissionSelectResult;
                            resolve(role);
                        }
                    });
                }
            });
        });
    },

    EditRole: async function (roleId, roleData) {

        try {
            const { roleId, description, permissions } = roleData;

            // Filter out permissions
            const PermissionDetails = permissions.filter(item => item.action !== 'none');
            if (logger.isDebugEnabled()) {            
                logger.debug(`Filtered Permissions: ${JSON.stringify(PermissionDetails)}`);
            }
            const result = await new Promise((resolve, reject) => {

                const roleInsertSql = ` UPDATE role
                                        SET roleId = ?
                                            , description = ?
                                            , lastUpdateAt = NOW()
                                    WHERE roleId = ?	 ; `;


                db.query(roleInsertSql, [roleId, description, roleId], async (roleerror, roleresult) => {
                    if (roleerror) {
                        logger.error(`Error updating role in database: ${roleerror.message}`);
                        reject(new Error('Error updateing role to database: ' + roleerror.message));
                    } else {
                        try {
                            const permissions = PermissionDetails.map(item => [roleId, item.resourceId, item.action]);
                            if (logger.isDebugEnabled()) {
                                logger.debug(`Saving Permissions for Role ID: ${roleId}, Permissions: ${JSON.stringify(permissions)}`);
                            }
                            await this.SavePermissions(roleId, permissions);
                            logger.info(`Role and Permissions updated successfully for Role ID: ${roleId}`);
                            resolve(roleresult);
                        } catch (error) {
                            logger.error(`Failed to save permissions for Role ID: ${roleId}: ${error.message}`);
                            reject(new Error('Failed to save permissions: ' + error.message));
                        }
                    }
                });
            });

            return (result);

        }
        catch (error) {
            logger.error(
                `An error occurred while update role, error: ${error.message}`
              );
            throw error;
        }
    },

    deleteRole: function (roleId) {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM role WHERE roleid = ?`;
            db.query(sql, [roleId], (error, result) => {
                if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                    reject(new Error('Error deleting role from database: ' + error.message));
                } else {
                    resolve({ message: 'Role deleted successfully' });
                }
            });
        });
    },

    SavePermissions: async function (roleId, permissions) {
        try {
            // Delete all the permissions of the Roles
            const deleteSql = `DELETE FROM permission WHERE roleId = ? ;`;
            await new Promise((resolve, reject) => {
                db.query(deleteSql, [roleId], (deleteError, deleteResult) => {
                    if (deleteError) {
                        reject(new Error('Error deleting permissions from database: ' + deleteError.message));
                    } else {
                        resolve(deleteResult);
                    }
                });
            });

            // Insert permissions for the Role
            try {
                const insertSql = `INSERT INTO permission (roleId, resourceId, \`action\`) VALUES ?`;
                const insertResult = await new Promise((resolve, reject) => {
                    db.query(insertSql, [permissions], (insertError, insertResult) => {
                        if (insertError) {
                            reject(new Error('Error adding permissions to database: ' + insertError.message));
                        } else {
                            resolve(insertResult);
                        }
                    });
                });

                return insertResult;

            } catch (insertError) {
                logger.error(
                    `An error occurred while save permissions, error: ${error.message}`
                  );
                throw insertError;
            }
        }
        catch (deleteError) {
            logger.error(
                `An error occurred while delete permissions, error: ${error.message}`
              );
            throw deleteError;
        }
    }

};

async function getFilteredRoles(allRoles, userId) {

    const userRoles = await roleService.getRolesByUser(userId);

    // Step 1: Check if userRoles includes "Admin"
    const hasAdminRole = userRoles.some(role => role.roleId === 'Admin');

    // Step 2: Process allRoles to add a disabled property
    const processedRoles = allRoles.map(role => {
        if (role.roleId === 'Admin') {
            return { ...role, disabled: true };
        }
        if (role.roleId === 'Sponsor Super User' && !hasAdminRole) {
            return { ...role, disabled: true };
        }
        return { ...role, disabled: false };
    });

    return processedRoles;
}

async function getRolesWithPaging(filter) {
    const page = filter.page || 1;
    const limit = filter.pagesize || 10;
    const offset = (page - 1) * limit;
    return ` LIMIT ${limit} OFFSET ${offset} `;
};

async function getRoleCount() {
    count = await new Promise((resolve, reject) => {

        const sql = ` SELECT count(*) as count FROM role ;`;

        db.query(sql, (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(new Error('Error: ' + error.message));
            } else {
                resolve(result[0].count);
            }
        });

    });
    return count;
};

module.exports = roleService;