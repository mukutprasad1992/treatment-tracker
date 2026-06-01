const db = require('../config/database');
const therapyFieldLabel = require('../../templates/therapyFieldsLabel.json');
const logger = require('../util/logger');
const getCurrentLine = require("get-current-line").default;
const labelService = {
  getAllLabels: async function (filter) {
    try {
      const paging = filter.nolimit ? `` : await getLabelsWithPaging(filter);

      // Get Data
      const data = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM fieldlabel ${paging};`;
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
      const totalcount =
        filter.totalcount === -1 ? await getLabelCount() : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };
      return result;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getLabelsByTherapyId: async function (therapyId, language) {
    try {
      const labelsResult = await new Promise((resolve, reject) => {
        const labelsql = `SELECT * FROM fieldlabel WHERE therapyId = ?;`;
        db.query(labelsql, [therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving labels from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      const newMap = new Map();
      const labelResultFields = labelsResult.forEach((item) => {
        const key = item.fieldName;
        const language = item.language;
        const mapKey = `${key}_${language}`;
        newMap.set(mapKey, item.overrideValue);
      });

      const getAdditionalFields = await getAdditionalFieldsFunction(therapyId);
      const updatedAdditionFields = await getAdditionalFields.map((item) => ({
        // key: item.defaultLabel.replace(/\s+/g, ""),
        key: item.name,
        language,
        defaultLabel: item.defaultLabel,
        screens: item.entityType,
        description: "",
        dataType: item.dataType,
      }));

      const defaultLabelList = JSON.parse(JSON.stringify(therapyFieldLabel));
      defaultLabelList.forEach((item) => {
        item.language = language;
      });
      
      const mergedAdditionalAndDefaultArray = await defaultLabelList.concat(
        updatedAdditionFields
      );

      const fieldLabels = mergedAdditionalAndDefaultArray.map(
        (label, index) => {
          const mapKey = `${label.key}_${label.language}`;
          let newValue = "";
          if (newMap.has(mapKey)) {
            newValue = newMap.get(mapKey);
          }
          return {
            id: index,
            ...label,
            newLabel: newValue,
          };
        }
      );

      return fieldLabels.filter((val) => val.language === language);
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  add: async function (labelData) {
    try {
      const { therapyId, fieldName, language, overrideValue, entity } =
        labelData;
      const existingLabel = await getExistingLabel(labelData);
      if (existingLabel) {
        if (!overrideValue) {
          const result = await this.deleteLabel(existingLabel.id);
          return result;
        }
        const result = await this.edit(existingLabel.id, labelData);
        return result;
      } else {
        const result = await new Promise((resolve, reject) => {
          const sql = ` INSERT INTO fieldlabel (therapyId,fieldName, language, overrideValue,entity,lastUpdateAt) 
                              VALUES(?,?, ?, ?,?, NOW());`;
          db.query(
            sql,
            [therapyId, fieldName, language, overrideValue, entity],
            async (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error("Error adding label to database: " + error.message)
                );
              } else {
                resolve(result);
              }
            }
          );
        });
        return result;
      }
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  edit: async function (labelId, labelData) {
    try {
      const { therapyId, fieldName, language, overrideValue, entity } =
        labelData;

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE fieldlabel
                        SET id=?, therapyId=?, fieldName=?, language=?, overrideValue=?,entity=?, lastUpdateAt=NOW()
                        WHERE id= ?;`;

        db.query(
          sql,
          [
            labelId,
            therapyId,
            fieldName,
            language,
            overrideValue,
            entity,
            labelId,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding label to database: " + error.message)
              );
            } else {
              resolve(result);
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

  deleteLabel: async function (labelId) {
    const result = await new Promise((resolve, reject) => {
      const sql = `DELETE FROM fieldlabel WHERE id = ?`;
      db.query(sql, [labelId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error("Error deleting label from database: " + error.message)
          );
        } else {
          resolve(result);
        }
      });
    });
    return result;
  },

  getLabelById: async function (id) {
    try {
      const labelsResult = await new Promise((resolve, reject) => {
        const labelsql = `SELECT * FROM fieldlabel WHERE id = ?;`;
        db.query(labelsql, [id], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving labels from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return labelsResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },
};

async function getLabelsWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
}

async function getAdditionalFieldsFunction(therapyId) {
  const result = await new Promise((resolve, reject) => {
    const sql = `SELECT * FROM entityattributeextensiondefinition e WHERE e.therapyId=? ;`;
    db.query(sql, [therapyId], (error, result) => {
      if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

        reject(new Error("Error: " + error.message));
      } else {
        resolve(result);
      }
    });
  });
  return result;
}


async function getLabelCount() {
  count = await new Promise((resolve, reject) => {
    const sql = `SELECT count(*) as count FROM fieldlabel;`;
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
}

async function getExistingLabel(labelData) {
  if (logger.isSillyEnabled()){
    logger.silly(labelData);
  };

  try {
    const { therapyId, fieldName, language } = labelData;
    const result = await new Promise((resolve, reject) => {
      const qry = `SELECT * FROM fieldlabel WHERE therapyId=? AND fieldName=? AND language=?`;
      db.query(qry, [therapyId, fieldName, language], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(newError('Error: ', error.message));
        } else {
          resolve(result[0]);
        }
      })
    });
    return result;
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

module.exports = labelService;