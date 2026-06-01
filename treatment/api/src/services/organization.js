const db = require("../config/database");
const orgTypes = require("../config/all.system.organization.json");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const organizationService = {
  getAllOrganizations: async function (filter) {
    try {
      const paging = filter.nolimit ? `` : await getOrganizationsWithPaging(filter);

      // For Data Segregation
      let dataSegregation = ``;
      if (!filter.loginUser.superuser) {
        dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = o.organizationId AND lu.userId = '${filter.loginUser.userId}' `;
      }

      // Get Data
      const data = await new Promise((resolve, reject) => {
        const sql = `SELECT * 
                      FROM organization o  
                      ${dataSegregation}  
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

      // Get Total Count
      const totalcount = filter.totalcount === -1 ? await getOrganizationCount(dataSegregation) : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while get organization count, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrganization: async function (organizationId, loginUser, getAll = false) {
    try {
      const organizationResult = await new Promise((resolve, reject) => {
        // For Data Segregation
        let dataSegregation = ``;
        if (!loginUser.superuser && !getAll) {
          dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = o.organizationId AND lu.userId = '${loginUser.userId}' `;
        }

        const organizationsql = ` SELECT * FROM organization o ${dataSegregation} WHERE o.organizationId = ? ;`;
        db.query(organizationsql, [organizationId], (error, result) => {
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


      return organizationResult;
    } catch (error) {
      logger.error(
        `An error occurred while get organization, error: ${error.message}`
      );
      throw error;
    }
  },

  add: async function (organizationData) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO organization (organizationId, parentOrganizationId, description, securityLevel, website, contactEmail, contactName, city, state, country, name, alias,phone, lastUpdateAt,type) 
                            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, NOW(),?);`;

        db.query(
          sql,
          [
            organizationData.organizationId,
            organizationData.parentOrganizationId,
            organizationData.description,
            organizationData.securityLevel,
            organizationData.website,
            organizationData.contactEmail,
            organizationData.contactName,
            organizationData.city,
            organizationData.state,
            organizationData.country,
            organizationData.name,
            organizationData.alias,
            organizationData.phone,
            organizationData.organizationType,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error adding organization to database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while adding organization, error: ${error.message}`
      );
      throw error;
    }
  },

  edit: async function (id, organizationData) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE organization
                        SET parentOrganizationId=?, description=?, securityLevel=?, website=?, contactEmail=?, contactName=?, city=?, state=?, country=?, name=?, alias=?, phone=?, type=?,lastUpdateAt=NOW()
                        WHERE organizationId= ?;`;

        db.query(
          sql,
          [
            organizationData.parentOrganizationId,
            organizationData.description,
            organizationData.securityLevel,
            organizationData.website,
            organizationData.contactEmail,
            organizationData.contactName,
            organizationData.city,
            organizationData.state,
            organizationData.country,
            organizationData.name,
            organizationData.alias,
            organizationData.phone,
            organizationData.organizationType,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error adding organization to database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while update organization, error: ${error.message}`
      );
      throw error;
    }
  },

  delete: async function (id) {
    try {
      const result = await new Promise((resolve, reject) => {
        const deleteorganizationSql = `DELETE FROM organization WHERE organizationId=?;`;

        db.query(deleteorganizationSql, [id], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error deleting organization from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while delete organization, error: ${error.message}`
      );
      throw error;
    }
  },
  addUsers: async function (id, users) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE user SET ownerOrgId=?, lastUpdateAt=NOW() WHERE userId IN (?);`;

        db.query(sql, [id, users], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error adding organization to user database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while save user, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrgTypes: async function () {
    try {
      return orgTypes;
    } catch (error) {
      logger.error(
        `An error occurred while get organization type, error: ${error.message}`
      );
      throw error;
    }
  },
};

async function getOrganizationsWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
};

async function getOrganizationCount(dataSegregation) {
  count = await new Promise((resolve, reject) => {
    const sql = ` SELECT count(*) as count FROM organization o ${dataSegregation}  ;`;

    db.query(sql, (error, result) => {
      if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

        reject(new Error("Error: " + error.message));
      } else {
        resolve(result[0].count);
      }
    });
  });
  return count;
};

module.exports = organizationService;
