const db = require('../config/database');
const queryCondition = require('../util/queryCondition');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const AuditTrailService = {
  getAllAuditList: async function (filter, searchFilter) {
    let paging = ``;
    if (!filter.nolimit) {
      const page = filter.page || 1;
      const limit = filter.pagesize || 10;
      const offset = (page - 1) * limit;

      paging = ` LIMIT ${limit} OFFSET ${offset} `;
    }
    const { sql } = constructQuery(searchFilter);
    const query = `${sql} ORDER BY changeId DESC ${paging}`;
    const data = await new Promise((resolve, reject) => {
      db.query(query, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error("Error retrieving Audit from database: " + error.message)
          );
        } else {
          resolve(result);
        }
      });
    });
    if (filter.nolimit) {
      return data;
    }

    let count = filter.totalcount;
    if (!filter.nolimit && filter.totalcount === -1) {
      count = await new Promise((resolve, reject) => {
        const sql = `SELECT count(*) as count FROM audittrail`;

        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error: " + error.message));
          } else {
            resolve(result[0].count);
          }
        });
      });
    }

    const result = {
      totalcount: count,
      data: data,
    };
    return result;
  },

  getAuditRecord: async function (searchFilter) {
    const { sql } = constructQueryForRecord(searchFilter);
    const query = `${sql}`;

    const data = await new Promise((resolve, reject) => {
      db.query(query, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error(
              "Error retrieving audit record from database: " + error.message
            )
          );
        } else {
          resolve(result);
        }
      });
    });
    return data;
  },

  getAuditChangedAt: async function (searchFilter) {
    const { sql } = constructQueryForChangedAtRecord(searchFilter);
    const query = `${sql}`;

    const data = await new Promise((resolve, reject) => {
      db.query(query, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error(
              "Error retrieving audit record from database: " + error.message
            )
          );
        } else {
          resolve(result);
        }
      });
    });
    return data;
  },

  getAuditDetailsById: async function (id) {
    const { sql } = constructQueryForFindRecord(id);
    const query = `${sql}`;

    const data = await new Promise((resolve, reject) => {
      db.query(query, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error(
              "Error retrieving audit record from database: " + error.message
            )
          );
        } else {
          resolve(result);
        }
      });
    });
    return data;
  },
};

function constructQuery(searchFilter) {
  try {
    let _select = "SELECT * FROM audittrail";
    let _where = " WHERE 1=1 ";
    const _conditions = queryCondition(searchFilter);
    return { sql: _select + _where + _conditions };
  } catch (error) {
    logger.error(
      `Error while geting audit  details. error: ${error.message}`
    );
    throw error;
  }
}

function constructQueryForRecord(searchFilter) {
  try {
    let _whereCondition = ``;
    const conditions = [];
    if (searchFilter.entityType) {
      conditions.push(`bizEntityType = '${searchFilter.entityType}'`);
    }
    if (searchFilter.entityId) {
      conditions.push(`bizEntityId = '${searchFilter.entityId}'`);
    }
    if (searchFilter.entitySubType) {
      conditions.push(`bizSubType = '${searchFilter.entitySubType}'`);
    }
    if (searchFilter.entitySubId) {
      conditions.push(`bizSubEntityId = '${searchFilter.entitySubId}'`);
    }
    // Disable from BE because we want all data records for order shipment
    // if (searchFilter.changeOn) {
    //   conditions.push(`changeOn = '${searchFilter.changeOn}'`);
    // }
    // If there are conditions, join them with 'AND' for the WHERE clause
    if (conditions.length > 0) {
      _whereCondition = ` WHERE ` + conditions.join(" AND ");
    }
    let _select = `SELECT changeId, changeAt, changeBy, detail, bizEntityType, bizEntityId, bizSubType, bizSubEntityId, changeOn FROM audittrail ${_whereCondition} ORDER BY changeId ASC `;
    return { sql: _select };
  } catch (error) {
    logger.error(
      `An error occurred while constructing the query for the record: ${error.message}`
    );
    throw error;
  }
}

function constructQueryForChangedAtRecord(searchFilter) {
  try {
    let _whereCondition = ``;
    const conditions = [];
    if (searchFilter.entityType) {
      conditions.push(`bizEntityType = '${searchFilter.entityType}'`);
    }
    if (searchFilter.entityId) {
      conditions.push(`bizEntityId = '${searchFilter.entityId}'`);
    }
    if (searchFilter.entitySubType) {
      conditions.push(`bizSubType = '${searchFilter.entitySubType}'`);
    }
    if (searchFilter.entitySubId) {
      conditions.push(`bizSubEntityId = '${searchFilter.entitySubId}'`);
    }
    if (searchFilter.changeOn) {
      conditions.push(`changeOn = '${searchFilter.changeOn}'`);
    }
    // If there are conditions, join them with 'AND' for the WHERE clause
    if (conditions.length > 0) {
      _whereCondition = ` WHERE ` + conditions.join(" AND ");
    }
    let _select = `SELECT changeId, changeAt, changeBy, detail, bizEntityType, bizEntityId, bizSubType, bizSubEntityId, changeOn FROM audittrail ${_whereCondition} ORDER BY 1 DESC LIMIT 1`;
    return { sql: _select };
  } catch (error) {
    logger.error(
      `An error occurred while construct query for changed at record: ${error.message}`
    );
    throw error;
  }
}

function constructQueryForFindRecord(id) {
  try {
    let _select = `SELECT * FROM audittrail WHERE changeId = ${id}`;
    return { sql: _select };
  } catch (error) {
    logger.error(
      `An error occurred while construct query for find record: ${error.message}`
    );
    throw error;
  }
}

module.exports = AuditTrailService;