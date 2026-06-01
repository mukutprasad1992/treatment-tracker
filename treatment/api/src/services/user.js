const db = require('../config/database');
const moment = require('moment');
const fs = require('fs');
const path = require('path');
const roleService = require('./roles');
const { func } = require('joi');
const bcrypt = require("bcrypt");
const logger = require('../util/logger')
const getCurrentLine = require("get-current-line").default;
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

const UsersService = {
  getAllUsers: async function (filter) {
    try {
      // Paging
      const paging = filter.nolimit ? `` : await getUsersWithPaging(filter);

      // For Data Segregation
      let dataSegregation = ``;
      if (!filter.loginUser.superuser) {
        dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = u.ownerOrgId AND lu.userId = '${filter.loginUser.userId}' `;
      }

      // For Filter Condition
      let condition = ` WHERE 1 = 1 `;
      if (filter && filter.organizationid) {
        condition += ` AND u.ownerOrgId = '${filter.organizationid}' `;
      } else if (filter && filter.excludeorgid) {
        condition += ` AND (ifnull(u.ownerOrgId, '') = '' OR u.ownerOrgId != '${filter.excludeorgid}' ) `;
      }

      // Get Data
      const data = await new Promise((resolve, reject) => {
        const sql = `
                      SELECT 
                      u.userid,
                      u.firstName,
                      u.lastName,
                      u.email,
                      u.phone,
                      u.ownerOrgId as organizationId,
                      u.isActive,
                      u.passwordNextChange,
                      u.countryCode,
                      u.lastUpdateAt,
                      '' as roleId
                      FROM user u 
                      ${dataSegregation} 
                     ${condition} 
                     ${paging}`;

        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      if (filter.nolimit) {
        return data;
      }

      const totalcount =
        filter.totalcount === -1
          ? await getUserCount(dataSegregation, condition)
          : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };

      return result;
    } catch (e) {
      logger.error(e);
      throw e;
    }
  },

  getuser: async function (userId, loginUser, getAll = false) {
    try {
      const userResult = await new Promise((resolve, reject) => {
        // For Data Segregation
        let dataSegregation = ``;
        if (!loginUser.superuser && !getAll) {
          dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = u.ownerOrgId AND lu.userId = '${userId}' `;
        }

        const usersql = ` SELECT u.userId, u.ownerOrgId as organizationId, u.firstName, u.lastName, u.email, u.phone, u.isActive, u.password, u.passwordNextChange, u.lastUpdateAt , u.countryCode
                          FROM user u
                          ${dataSegregation}
                          WHERE u.userId = ? ;`;

        db.query(usersql, [userId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else if (result && result.length === 0) {
            resolve([]);
          } else {
            const user = result[0];
            // Fetch roles data
            const userRoles = await roleService.getRolesByUser(userId);
            user.roles = userRoles && userRoles.length > 0 ? userRoles : null;

            // fetch user Preferences
            const userPreferences = await this.getPreference(userId);
            user.preferences = userPreferences || null;

            resolve(user);
          }
        });
      });

      return userResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getEmailOnEdit: async function (emailId, userId, loginUser, getAll = false) {
    try {
      const emailResult = await new Promise((resolve, reject) => {
        // For Data Segregation
        let dataSegregation = ``;
        if (!loginUser.superuser && !getAll) {
          dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = u.ownerOrgId AND lu.email = '${emailId}' `;
        }

        const emailsql = ` SELECT u.userId, u.ownerOrgId as organizationId, u.firstName, u.lastName, u.email, u.phone, u.isActive, u.password, u.passwordNextChange, u.lastUpdateAt, u.countryCode
                          FROM user u
                          ${dataSegregation}
                          WHERE u.email = ? AND u.userId != ?;`;

        db.query(emailsql, [emailId, userId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else if (result && result.length === 0) {
            resolve([]);
          } else {
            resolve(result);
          }
        });
      });

      return emailResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getEmail: async function (emailId, loginUser, getAll = false) {
    try {
      const emailResult = await new Promise((resolve, reject) => {
        // For Data Segregation
        let dataSegregation = ``;
        if (!loginUser.superuser && !getAll) {
          dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = u.ownerOrgId AND lu.email = '${emailId}' `;
        }

        const emailsql = ` SELECT u.userId, u.ownerOrgId as organizationId, u.firstName, u.lastName, u.email, u.phone, u.isActive, u.password, u.passwordNextChange, u.lastUpdateAt , u.countryCode
                          FROM user u
                          ${dataSegregation}
                          WHERE u.email = ? ;`;

        db.query(emailsql, [emailId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else if (result && result.length === 0) {
            resolve([]);
          } else {
            resolve(result);
          }
        });
      });

      return emailResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getTherapyAccessApproverByTherapyId: async function (therapyId) {
    try {
      const userResult = await new Promise((resolve, reject) => {
        const usersql = ` 	SELECT u.userId, u.ownerOrgId as organizationId, u.firstName, u.lastName, u.email, u.phone, u.isActive 
                            FROM user u 
                              INNER JOIN user_role ur ON ur.userId = u.userId AND u.isActive = 1 
                              INNER JOIN role r ON r.roleId = ur.roleId 
                              INNER JOIN permission p ON p.roleId = r.roleId AND p.resourceId = 'therapy_access_approval' AND p.action = 'full'
                              inner join therapy t on u.ownerOrgId = t.ownerOrgId 
                            WHERE t.therapyId = ?
                            LIMIT 1 ;`;

        db.query(usersql, [therapyId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else if (result && result.length === 0) {
            resolve({});
          } else {
            const user = result[0];

            // Fetch roles data
            const userRoles = await roleService.getRolesByUser(user.userId);
            user.roles = userRoles && userRoles.length > 0 ? userRoles : null;

            resolve(user);
          }
        });
      });

      return userResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getOrderApproverByOrg: async function (organizationId) {
    try {
      const userResult = await new Promise((resolve, reject) => {
        const usersql = ` 	SELECT u.userId, u.ownerOrgId as organizationId, u.firstName, u.lastName, u.email, u.phone, u.isActive 
                            FROM user u 
                              INNER JOIN user_role ur ON ur.userId = u.userId AND u.isActive = 1 
                              INNER JOIN role r ON r.roleId = ur.roleId 
                              INNER JOIN permission p ON p.roleId = r.roleId AND p.resourceId = 'product_order_approval' AND p.action = 'full'
                            WHERE u.ownerOrgId = ? 
                            LIMIT 1 ;`;

        db.query(usersql, [organizationId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else if (result && result.length === 0) {
            resolve({});
          } else {
            const user = result[0];

            // Fetch roles data
            const userRoles = await roleService.getRolesByUser(user.userId);
            user.roles = userRoles && userRoles.length > 0 ? userRoles : null;

            resolve(user);
          }
        });
      });

      return userResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },
  add: async function (userData) {
    if (logger.isDebugEnabled()) {
      logger.debug("process.env.APP_SECRET_KEY " + process.env.APP_SECRET_KEY);
    }

    let getHashedPassword = await hashPassword(
      `${userData.password}-${process.env.APP_SECRET_KEY}`
    );
    if (logger.isSillyEnabled()) {
      logger.silly("getHashedPassword---> " + getHashedPassword);
    }

    userData = { ...userData, password: getHashedPassword };
    if (logger.isDebugEnabled()) {
      logger.debug("userData----> " + userData);
    }

    try {
      const {
        userId,
        organizationId,
        firstName,
        lastName,
        email,
        phone,
        isActive,
        password,
        passwordNextChange,
        roles,
        preferences,
        countryCode,
      } = userData;
      if (!roles || roles.length === 0) {
        throw new Error("Roles are required.");
      }
      let passwordNextChange_formated = null;
      if (passwordNextChange) {
        passwordNextChange_formated =
          moment(passwordNextChange).format(DATE_FORMAT);
      }

      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO user (userId,ownerOrgId,firstName, lastName, email, phone, isActive, password,passwordNextChange,countryCode , lastUpdateAt) VALUES(?,?, ?, ?, ?,?, ?, ?,?,?,NOW());`;

        db.query(
          sql,
          [
            userId,
            organizationId,
            firstName,
            lastName,
            email,
            phone,
            isActive,
            password,
            passwordNextChange_formated,
            countryCode,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding user to database: " + error.message)
              );
            } else {
              try {
                await saveRoles(userId, roles);

                // Save preferences
                if (preferences && Object.keys(preferences).length > 0) {
                  await this.savePreferences(userId, preferences);
                }

                resolve(result);
              } catch (error) {
                reject(
                  new Error("Failed to save permissions: " + error.message)
                );
              }
            }
          }
        );
      });

      return result;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  edit: async function (id, userData) {
    try {
      const {
        userId,
        organizationId,
        firstName,
        lastName,
        email,
        phone,
        isActive,
        password,
        passwordNextChange,
        roles,
        countryCode,
      } = userData;

      if (!roles || roles.length === 0) {
        logger.error("Roles are required for user edit operation.");
        throw new Error("Roles are required.");
      }

      let passwordNextChange_formated = null;
      if (passwordNextChange) {
        passwordNextChange_formated =
          moment(passwordNextChange).format(DATE_FORMAT);
      }

      const result = await new Promise(async (resolve, reject) => {
        let passwordChange = "";
        if (password) {
          try {
            const getHashedPassword = await hashPassword(
              `${password}-${process.env.APP_SECRET_KEY}`
            );
            passwordChange = ` password='${getHashedPassword}', `;
          } catch (hashError) {
            logger.error(
              `Error hashing password for user ID: ${id} - ${hashError.message}`
            );
            return reject(
              new Error(`Error hashing password: ${hashError.message}`)
            );
          }
        }

        const sql = `UPDATE user
                     SET ownerOrgId=?, firstName=?, lastName=?, email=?, phone=?, isActive=?, ${passwordChange} 
                     passwordNextChange=?,countryCode=?, lastUpdateAt=NOW()
                     WHERE userId=?;`;

        db.query(
          sql,
          [
            organizationId,
            firstName,
            lastName,
            email,
            phone,
            isActive,
            passwordNextChange_formated,
            countryCode,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              logger.error(
                `Error updating user in the database: ${error.message}`
              );
              reject(
                new Error("Error adding user to database: " + error.message)
              );
            } else {
              try {
                await saveRoles(userId, roles);
                logger.info(
                  `User roles updated successfully for user ID: ${userId}`
                );
                resolve(result);
              } catch (error) {
                logger.error(
                  `Failed to save roles for user ID: ${userId} - ${error.message}`
                );

                reject(
                  new Error("Failed to save permissions: " + error.message)
                );
              }
            }
          }
        );
      });
      return result;
    } catch (error) {
      logger.error(error);
      logger.error(
        `Error in user edit operation for user ID: ${id} - ${error.message}`
      );
      throw error;
    }
  },

  delete: async function (id) {
    try {
      const result = await new Promise((resolve, reject) => {
        const deleteUserSql = `DELETE FROM user WHERE userId=?;`;

        db.query(deleteUserSql, [id], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error deleting user from database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getPreference: async function (id) {
    try {
      const preferences = await new Promise((resolve, reject) => {
        const sql = ` SELECT * FROM userpreference WHERE userId=?; `;
        db.query(sql, [id], async (error, userpreferences) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding user to database: " + error.message)
            );
          } else {
            try {
              // Construct the absolute path to the file
              const filePath = path.join(
                __dirname,
                "../../templates",
                "userpreference.json"
              );

              let preferencesTemplate = JSON.parse(
                fs.readFileSync(filePath, "utf8")
              );

              updateJsonTemplate(preferencesTemplate, userpreferences);

              resolve(preferencesTemplate);
            } catch (error) {
              reject(new Error("Error: " + error.message));
            }
          }
        });
      });

      return preferences;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  savePreferences: async function (userId, preferences) {
    try {
      const prefs = Object.entries(preferences).map(([key, value]) => [
        userId,
        key,
        value,
      ]);

      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO userpreference (userId, preferenceName, preferenceValue)
                        VALUES ?
                      ON DUPLICATE KEY UPDATE
                      preferenceValue = VALUES(preferenceValue);;`;

        db.query(sql, [prefs], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding user to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (e) {
      logger.error(e);
      throw e;
    }
  },
};

async function hashPassword(plainTextPassword) {
  const saltRounds = 10; // Higher is safer but slower
  const hashedPassword = await bcrypt.hash(plainTextPassword, saltRounds);
  return hashedPassword;
}

function updateJsonTemplate(template, preferences) {
  preferences.forEach(pref => {
    if (pref.preferenceName === 'grid') {
      const gridUpdates = JSON.parse(pref.preferenceValue);
      gridUpdates.forEach(updateItem => {
        const templateItem = template.grid.find(item => item.name === updateItem.name);
        if (templateItem) {
          Object.assign(templateItem, updateItem);
        } else {
          template.grid.push(updateItem); // Add new grid items if not found
        }
      });
    } else {
      template[pref.preferenceName] = pref.preferenceValue;
    }
  });
}

async function saveRoles(userId, roles) {
  try {
    // Delete all the permissions of the Roles
    const deleteSql = `DELETE FROM user_role WHERE userId = ? ;`;
    await new Promise((resolve, reject) => {
      db.query(deleteSql, [userId], (deleteError, deleteResult) => {
        if (deleteError) {
          reject(new Error('Error deleting permissions from database: ' + deleteError.message));
        } else {
          resolve(deleteResult);
        }
      });
    });

    // Insert roles for the Role
    try {
      const roleIds = roles.map(roleId => [userId, roleId]);
      const insertSql = `INSERT INTO user_role (userId, roleId) VALUES ?`;
      const insertResult = await new Promise((resolve, reject) => {
        db.query(insertSql, [roleIds], (insertError, insertResult) => {
          if (insertError) {
            reject(new Error('Error adding roles to database: ' + insertError.message));
          } else {
            resolve(insertResult);
          }
        });
      });

      return insertResult;

    } catch (insertError) {
      logger.error(
        `An error occurred while save role, error: ${error.message}`
      );
      throw insertError;
    }
  }
  catch (deleteError) {
    logger.error(
      `An error occurred while delete role, error: ${error.message}`
    );
    throw deleteError;
  }
}

async function getUsersWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
};

async function getUserCount(dataSegregation, condition) {
  count = await new Promise((resolve, reject) => {

    const sql = ` SELECT 
                  count(*) as count
                FROM 
                  user AS u 
                    ${dataSegregation} 
               ${condition} ;`;

    db.query(sql, (error, result) => {
      if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

        reject(new Error('Error retrieving roles from database: ' + error.message));
      } else {
        resolve(result[0].count);
      }
    });
  });
  return count;
};

module.exports = UsersService;
