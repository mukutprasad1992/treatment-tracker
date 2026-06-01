const db = require("../config/database");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const attributeExtensionService = {
  addAttributeExtension: async function (attributeExtenstionData) {
    try {
      const {
        therapyId,
        name,
        entityType,
        dataType,
        defaultValue,
        defaultLabel,
        constraints,
        required,
      } = attributeExtenstionData;
      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO entityattributeextensiondefinition (therapyId, name, entityType, dataType, defaultValue, defaultLabel, constraints, required, lastUpdateAt) 
                              VALUES(?, ?, ?, ?,?, ?, ?, ?, NOW());`;

        db.query(
          sql,
          [
            therapyId,
            name,
            entityType,
            dataType,
            defaultValue,
            defaultLabel,
            constraints,
            required,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error while adding attribute extendion to database: " +
                    error.message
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
        `Error while adding attribute extendion to database: ${error.message}`
      );
      throw error;
    }
  },

  getAttributeExtenstion: async function (therapyId, getType) {
    try {
      let whereCondition = ` WHERE therapyId='${therapyId}' `;
      if (getType === "all") {
      } else {
        whereCondition += ` AND entityType = '${getType}'`;
      }
      const result = await new Promise((resolve, reject) => {
        const sql = ` SELECT * FROM entityattributeextensiondefinition ${whereCondition} ORDER BY ordinal `;
        db.query(sql, async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error while fetching attribute extendion to database: " +
                  error.message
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
        `Error while fetching attribute extendion to database: ${error.message}`
      );
      throw error;
    }
  },

  getAttributeExtenstionById: async function (attributeExtenstionId) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = ` SELECT * FROM entityattributeextensiondefinition WHERE attributeDefId = ${attributeExtenstionId}`;
        db.query(sql, async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error while adding attribute extendion to database: " +
                  error.message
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
        `Error while adding attribute extendion to database: ${error.message}`
      );
      throw error;
    }
  },

  updateAttributeExtenstion: async function (
    attributeExtentionId,
    attributeExtenstionPayload
  ) {
    try {
      const {
        therapyId,
        name,
        entityType,
        dataType,
        defaultValue,
        defaultLabel,
        constraints,
        required,
      } = attributeExtenstionPayload;
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE entityattributeextensiondefinition
                        SET therapyId=?, name=?, entityType=?, dataType=?, defaultValue=?, defaultLabel=?, constraints=?, required=?, lastUpdateAt=NOW()
                        WHERE attributeDefId= ?;`;
        db.query(
          sql,
          [
            therapyId,
            name,
            entityType,
            dataType,
            defaultValue,
            defaultLabel,
            constraints,
            required,
            parseInt(attributeExtentionId),
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error while adding attribute extension to database: " +
                    error.message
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
        `Error while adding attribute extension to database: ${error.message}`
      );
      throw error;
    }
  },

  checkAttributeExtenstionById: async function (attributeExtenstionId) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = ` SELECT COUNT(*) as count FROM attributeExtension WHERE attributeDefId = ${attributeExtenstionId}`;
        db.query(sql, async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error while adding attribute extendion to database: " +
                  error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      if (result && result[0].count > 0) {
        return {
          status: true,
          message:
            "This attribute is currently in use, so it cannot be deleted.",
        };
      } else {
        return {
          status: false,
          message: "You are eligible for delete this attribute defination.",
        };
      }
    } catch (error) {
      logger.error(
        `Error while adding attribute extendion to database: ${error.message}`
      );
      throw error;
    }
  },

  deleteAttributeExtenstionById: async function (attributeExtenstionId) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `DELETE FROM entityattributeextensiondefinition WHERE attributeDefId = ${attributeExtenstionId}`;
        db.query(sql, async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error while delete attribute extendion to database: " +
                  error.message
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
        `Error while delete attribute extendion to database: ${error.message}`
      );
      throw error;
    }
  },
};

module.exports = attributeExtensionService;
