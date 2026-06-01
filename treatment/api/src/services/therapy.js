const db = require("../config/database");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const samplesList = require("../config/all.sample.types.json");
const treatmentJourneyStepList = require("../config/all.treatment.journey.steps.json");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

function getDataSegregationSql(userId) {
  return ` AND t.therapyId in (select d.therapyId
    FROM therapyaccess ta
    INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
    INNER JOIN user u on u.userId = ta.userId and ta.userId = '${userId}'
    WHERE (u.ownerOrgId = t.ownerOrgId) OR (ta.status = 'approved' AND ta.therapyAdmin))`; 
}

const TherapyService = {
  getAlltherapy: async function (filter) {
    try {
      const paging = filter.nolimit
        ? ``
        : await getTherapiesWithPaging(filter);

      // For Data Segregation
      let dataSegregation = ``;

      if (!filter.loginUser.superuser) {
        dataSegregation = getDataSegregationSql(filter.loginUser.userId);
//         ` INNER JOIN  datavisibility d on d.therapyId = t.therapyId
// INNER JOIN therapyaccess ta ON ta.organizationId = d.organizationId AND ta.status = 'approved' and ta.userId = '${filter.loginUser.userId}' `
        // ` INNER JOIN user lu ON lu.ownerOrgId = t.ownerOrgId AND lu.userId = '${filter.loginUser.userId}' `;
      }

      let condition = ` WHERE 1 = 1 ${dataSegregation} `;

      const data = await new Promise((resolve, reject) => {
        const sql = ` SELECT * 
                                FROM therapy t 
                                ${condition} 
                                ${paging}`;

        if (logger.isSillyEnabled()) {
          logger.silly("getAlltherapy: " + sql);
        };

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
        filter.totalcount === -1
          ? await getTherapyCount(condition)
          : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving all therapy, error: ${error.message}`
      );
      throw error;
    }
  },

  entityAttributeList: async function (filter) {
    try {

      const data = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM entityattributeextensiondefinition;`;
        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error retrieving Attribute from database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });


      const result = {

        data
      }
      return result;
    }
    catch (error) {
      logger.error(
        `An error occurred while entity attribute list, error: ${error.message}`
      );
      throw error;
    }
  },

  getTherapy: async function (therapyId, loginUser, getAll = false) {
    try {
      // For Data Segregation
      let dataSegregation = ``;
      
      if (!loginUser.superuser && !getAll) {
        dataSegregation = getDataSegregationSql(loginUser.userId);
        // dataSegregation = ` INNER JOIN user lu ON lu.ownerOrgId = t.ownerOrgId AND lu.userId = '${loginUser.userId}' `;
      }
      const therapyResult = await new Promise((resolve, reject) => {
        const therapysql = ` SELECT * 
                                        FROM therapy t 
                                        WHERE t.therapyId  = ? ${dataSegregation};`;

        if (logger.isSillyEnabled()) {
          logger.silly("getTherapy: " + therapysql);
        }

        db.query(therapysql, [therapyId], (error, result) => {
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

      return therapyResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving therapy, error: ${error.message}`
      );
      throw error;
    }
  },

  add: async function (therapyData) {
    try {
      const format_startDate = therapyData.startDate
        ? await moment(therapyData.startDate).format(DATE_FORMAT)
        : null;
      const format_endDate = therapyData.endDate
        ? await moment(therapyData.endDate).format(DATE_FORMAT)
        : null;
      const result = await new Promise((resolve, reject) => {
        const sql = `
                    INSERT INTO therapy (
                        therapyId, 
                        ownerOrgId,
                        sampleTypes, 
                        treatmentStatuses,
                        name,
                        productName,
                        phase,
                        status, 
                        startDate, 
                        endDate, 
                        treatmentJourneySteps, 
                        drugAvailabilityDelayDefault,
                        monitoringAfterTreatment,
                        monitoringSampleType, 
                        multipleRawSampleForProduct,
                        lastUpdateAt,
                        modalityType,
                        modalitySubType
                    ) 
                    VALUES(?,?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?);`;

        db.query(
          sql,
          [
            therapyData.therapyId,
            therapyData.organizationId,
            JSON.stringify(therapyData.sampleType),
            JSON.stringify([]),
            therapyData.name,
            therapyData.productName,
            therapyData.types,
            therapyData.statusdetail,
            format_startDate,
            format_endDate,
            JSON.stringify(therapyData.treatmentJourneyStep),
            therapyData.drugAvailabilityDelayDefault,
            therapyData.drugAvailabilityDelayDefault,
            therapyData.sampleType,
            therapyData.drugAvailabilityDelayDefault,
            therapyData.modalityType,
            therapyData.modalitySubType,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding therapy to database: " + error.message)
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
        `An error occurred while save therapy, error: ${error.message}`
      );
      throw error;
    }
  },

  edit: async function (id, therapyData) {
    try {
      const format_startDate = therapyData.startDate
        ? await moment(therapyData.startDate).format(DATE_FORMAT)
        : null;
      const format_endDate = therapyData.endDate
        ? await moment(therapyData.endDate).format(DATE_FORMAT)
        : null;
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE therapy
                             SET sampleTypes=?, 
                                 treatmentStatuses=?, 
                                 name=?, 
                                 productName=?,
                                 phase=?, 
                                 status=?, 
                                 startDate=?, 
                                 endDate=?, 
                                 treatmentJourneySteps=?, 
                                 drugAvailabilityDelayDefault=?, 
                                 monitoringAfterTreatment=?, 
                                 monitoringSampleType=?, 
                                 multipleRawSampleForProduct=?, 
                                 lastUpdateAt=NOW(),
                                 modalityType=?,
                                 modalitySubType=?,
                                 ownerOrgId=?,
                                 lastUpdateAt=NOW()
                             WHERE therapyId = ?;`;

        db.query(
          sql,
          [
            JSON.stringify(therapyData.sampleTypes),
            JSON.stringify(therapyData.treatmentStatuses),
            therapyData.name,
            therapyData.productName,
            therapyData.phase,
            therapyData.status,
            format_startDate,
            format_endDate,
            JSON.stringify(therapyData.treatmentJourneySteps),
            therapyData.drugAvailabilityDelayDefault,
            therapyData.drugAvailabilityDelayDefault,
            therapyData.sampleTypes,
            therapyData.drugAvailabilityDelayDefault,
            therapyData.modalityType,
            therapyData.modalitySubType,
            therapyData.ownerOrgId,
            id,
          ],
          (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error updating therapy in the database: " + error.message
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
        `An error occurred while update therapy, error: ${error.message}`
      );
      throw error;
    }
  },

  delete: async function (id) {
    try {
      const result = await new Promise((resolve, reject) => {
        const deleteTherapySql = `DELETE FROM therapy WHERE therapyId =?;`;

        db.query(deleteTherapySql, [id], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error deleting therapy from database: " + error.message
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
        `An error occurred while delete therapy, error: ${error.message}`
      );
      throw error;
    }
  },

  manufacturerList: async function (therapyId) {
    try {
      const manufacturerListResult = await new Promise((resolve, reject) => {
        const therapysql = `
                    SELECT org.*
                    FROM datavisibility dv
                    INNER JOIN organization org ON org.organizationId = dv.organizationId
                    WHERE dv.therapyId = ?
                    AND org.type = 'CDMO';
                `;
        db.query(therapysql, [therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error retrieving list from database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return manufacturerListResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving manufacture list by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },
  labsList: async function (therapyId) {
    try {
      const labsListResult = await new Promise((resolve, reject) => {
        const therapysql = `
                    SELECT org.*
                    FROM datavisibility dv
                    INNER JOIN organization org ON org.organizationId = dv.organizationId
                    WHERE dv.therapyId = ?
                    AND org.type = 'LAB';
                `;
        db.query(therapysql, [therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error retrieving list from database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return labsListResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving sites by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  HCPList: async function (therapyId, loginUser) {
    try {
      const HCPListResult = await new Promise((resolve, reject) => {

        let sqlFrom = '';
        let sqlWhere = '';

        if (loginUser.orgtype === 'HCP') {
          sqlFrom = ` INNER JOIN user u ON u.ownerOrgId = org.organizationId `;
          sqlWhere = ` AND u.userId = '${loginUser.userId}' `;
        }

        const therapysql = `
                    SELECT org.*
                    FROM datavisibility dv
                      INNER JOIN organization org ON org.organizationId = dv.organizationId
                      ${sqlFrom}
                    WHERE dv.therapyId = ? AND org.type = 'HCP' ${sqlWhere} ;
                `;
        db.query(therapysql, [therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error retrieving list from database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });

      return HCPListResult;
      // return loginUser.superuser
      //   ? HCPListResult
      //   : HCPListResult.filter(
      //     (hcp) => hcp.organizationId === loginUser.organizationId
      //   );
    } catch (error) {
      logger.error(
        `An error occurred while retrieving HCP list by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getProductList: async function (filter) {
    const sql = `SELECT o.*
                FROM organization o
                LEFT JOIN datavisibility dv ON dv.organizationId = o.organizationId AND dv.therapyId = ?
                WHERE o.type = 'CDMO' AND dv.organizationId IS NULL ;`;

    return new Promise((resolve, reject) => {
      db.query(sql, [filter.therapyId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          console.error("Error retrieving sites from database:", error.message);
          reject(
            new Error("Error retrieving sites from database: " + error.message)
          );
        } else {
          resolve(result);
        }
      });
    });
  },
  getLabsList: async function (filter) {
    const sql = `SELECT o.*
                FROM organization o
                LEFT JOIN datavisibility dv ON dv.organizationId = o.organizationId AND dv.therapyId = ?
                WHERE o.type = 'LAB' AND dv.organizationId IS NULL ;`;

    return new Promise((resolve, reject) => {
      db.query(sql, [filter.therapyId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          console.error("Error retrieving sites from database:", error.message);
          reject(
            new Error("Error retrieving sites from database: " + error.message)
          );
        } else {
          resolve(result);
        }
      });
    });
  },

  getHCP: async function (filter) {
    const sql = `SELECT o.*
                FROM organization o
                LEFT JOIN datavisibility dv ON dv.organizationId = o.organizationId AND dv.therapyId = ?
                WHERE o.type = 'HCP' AND dv.organizationId IS NULL ;`;

    return new Promise((resolve, reject) => {
      db.query(sql, [filter.therapyId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          console.error("Error retrieving sites from database:", error.message);
          reject(
            new Error("Error retrieving sites from database: " + error.message)
          );
        } else {
          resolve(result);
        }
      });
    });
  },

  addManufacturerOrg: async function (therapyId, manufacturerOrgs) {
    try {
      const therapySites = manufacturerOrgs.map((manufacturerOrg) => [
        manufacturerOrg,
        therapyId,
      ]);

      const sql = `INSERT INTO datavisibility (organizationId, therapyId) VALUES ?;`;

      const insertResult = await new Promise((resolve, reject) => {
        db.query(sql, [therapySites], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error adding site to therapy: " + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return insertResult;
    } catch (error) {
      logger.error(
        `An error occurred while save manufactur organization sites by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },
  addLabOrg: async function (therapyId, labOrgs) {
    try {
      const therapySites = labOrgs.map((manufacturerOrg) => [
        manufacturerOrg,
        therapyId,
      ]);

      const sql = `INSERT INTO datavisibility (organizationId, therapyId) VALUES ?;`;

      const insertResult = await new Promise((resolve, reject) => {
        db.query(sql, [therapySites], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error adding site to therapy: " + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return insertResult;
    } catch (error) {
      logger.error(
        `An error occurred while save lab organization by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  addHCPOrg: async function (therapyId, HCPOrgs) {
    try {
      const therapySites = HCPOrgs.map((HCPOrg) => [HCPOrg, therapyId]);

      const sql = `INSERT INTO datavisibility (organizationId, therapyId) VALUES ?;`;

      const insertResult = await new Promise((resolve, reject) => {
        db.query(sql, [therapySites], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error adding site to therapy: " + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return insertResult;
    } catch (error) {
      logger.error(
        `An error occurred while save HCP organization by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  alltreatmentstatuses: function () {
    return new Promise((resolve, reject) => {
      try {
        const filePath = path.join(
          __dirname,
          "../config",
          "all.treatment.statuses.json"
        );
        let treatmentStatuses = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (treatmentStatuses) {
          resolve(treatmentStatuses);
        } else {
          reject(new Error("No default template exists..!"));
        }
      } catch (e) {
        reject(new Error(e.message));
      }
    });
  },

  TreatmentJourneyStep: function () {
    return new Promise((resolve, reject) => {
      try {
        const filePath = path.join(
          __dirname,
          "../config",
          "all.treatment.journey.steps.json"
        );
        let treatmentJourneySteps = JSON.parse(
          fs.readFileSync(filePath, "utf8")
        );
        if (treatmentJourneySteps) {
          resolve(treatmentJourneySteps);
        } else {
          reject(new Error("No default template exists..!"));
        }
      } catch (e) {
        reject(new Error(e.message));
      }
    });
  },

  updatedtreatmentstatuses: function (therapyId) {
    return new Promise((resolve, reject) => {
      if (!therapyId) {
        return reject(new Error("Invalid therapyId provided."));
      }

      const therapysql = `SELECT treatmentJourneySteps FROM therapy WHERE therapyId = ?;`;
      db.query(therapysql, [therapyId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          console.error("Database query error:", error);
          return reject(
            new Error("Error retrieving treatment statuses from database:" + error.message)
          );
        }

        if (result.length === 0) {
          return reject(
            new Error("No treatment statuses found for the provided therapyId.")
          );
        }

        try {
          // Extract and parse treatmentJourneySteps
          const fetchedStatuses = result[0].treatmentJourneySteps;

          // Read and parse existing statuses from the file
          const filePath = path.join(
            __dirname,
            "../config",
            "all.treatment.statuses.json"
          );
          const fileContent = fs.readFileSync(filePath, "utf8");
          const existingStatuses = JSON.parse(fileContent);

          //Implement on 04-09-2024 As per new logic with static template
          const getTemplateJson = existingStatuses;
          const getDBStoredStatus = fetchedStatuses;

          // Create a Set of steps from therapySteps for quick lookup
          const therapyStepsMap = new Map(
            getDBStoredStatus.map((step) => [step.step, step])
          );

          // Merge and add `used: true` property if step exists in therapySteps
          const mergedStatuses = getTemplateJson.map((templateStep) => {
            const getTherapyStep = therapyStepsMap.get(templateStep.step);
            if (getTherapyStep) {
              return {
                ...templateStep,
                used: true,
                approval: getTherapyStep.approval,
                signature: getTherapyStep.signature,
              };
            } else {
              return {
                ...templateStep,
                used: false,
                approval: false,
                signature: false,
              };
            }
          });
          resolve(mergedStatuses);
        } catch (e) {
          reject(new Error("Error processing treatment statuses: " + e));
        }
      });
    });
  },

  getSamplesList: async function () {
    try {
      return samplesList;
    } catch (error) {
      reject(new Error("Error processing Samples List:" + error));
    }
  },

  getSampleByTherapyId: async function (therapyId) {
    try {
      const sampleResult = await new Promise((resolve, reject) => {
        const sampleSql = ` SELECT sampleTypes FROM  therapy WHERE therapyId = ? ;`;
        db.query(sampleSql, [therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Sample from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      const sample = sampleResult[0].sampleTypes;
      const sampleStr =
        "[" +
        sample
          .replace(/^\[|\]$/g, "")
          .split(",")
          .map((item) => item.trim())
          .map((item) => `"${item}"`)
          .join(",") +
        "]";
      const samplesObj = JSON.parse(sampleStr);
      const result = samplesList
        .filter((sample) => samplesObj.includes(sample.sampleTypeId))
        .map((value) => value.sampleType);
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving sample by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },


  getAttributeExtensionByEntityId: async function (therapyId, entityType, entityId) {
    try {
      const attributeResult = await new Promise((resolve, reject) => {

        const sql = `
          SELECT
e.attributeDefId,
e.therapyId,
e.entityType,
e.name,
e.dataType,
e.defaultValue,
e.constraints,
e.ordinal,
e.defaultLabel,
e.required,
v.attributeValueId,
(CASE WHEN v.value IS NULL THEN e.defaultValue ELSE v.value END) AS value,
v.entityId,
v.lastUpdateAt
FROM entityattributeextensiondefinition e
LEFT JOIN attributeExtension v ON v.attributeDefId = e.attributeDefId
WHERE e.therapyId = ?  AND e.entityType =  ?  AND IFNULL(v.entityId,0)=  ? ;`;



        db.query(sql, [therapyId, entityType, entityId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Attribute Extension from database: " +
                error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return attributeResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving attribute extension by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getAttributeExtension: async function (therapyId, entityType, entityId = null) {
    try {

      const attributeResult = await new Promise((resolve, reject) => {
        let sql = '';

        if (entityId) {
          sql = `
          SELECT
          e.attributeDefId,
          e.therapyId,
          e.entityType,
          e.name,
          e.dataType,
          e.defaultValue,
          e.constraints,
          e.ordinal,
          e.defaultLabel,
          e.required,
          v.attributeValueId,
          (CASE WHEN v.value IS NULL THEN e.defaultValue ELSE v.value END) AS value,
          v.entityId,
          v.lastUpdateAt
          FROM entityattributeextensiondefinition e
          LEFT JOIN attributeExtension v ON v.attributeDefId = e.attributeDefId AND IFNULL(v.entityId,0)=  '${entityId}'
          WHERE e.therapyId = ?  AND e.entityType =  ? ORDER BY e.ordinal; ;`;
         
         } else {
          sql = `SELECT
          e.attributeDefId,
          e.therapyId,
          e.entityType,
          e.name,
          e.dataType,
          e.defaultValue,
          e.constraints,
          e.ordinal,
          e.defaultLabel,
          e.required,
          0 AS attributeValueId,
          e.defaultValue AS value,
          e.lastUpdateAt
          FROM entityattributeextensiondefinition e
          WHERE e.therapyId = ? AND e.entityType =  ? ORDER BY e.ordinal; ;`
         }


        db.query(sql, [therapyId, entityType], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error retrieving Attribute Extension from database: " + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return attributeResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving attribute extension, error: ${error.message}`
      );
      throw error;
    }
  },

  getTreatmentJourneyStepList: async function () {
    try {
      return treatmentJourneyStepList;
    } catch (error) {
      reject(new Error("Error processing treatment journey list: " + error));
    }
  },

  addIntegration: async function (integrationData, userId) {
    try {
      const { therapyId, description, url, client_id, client_secret, app_key, type, defaultAccount, additionalParameters } = integrationData
      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO integration (therapyId,description,url,client_id,client_secret,app_key,type,defaultAccount,lastUpdateAt,lastUpdateBy,additionalParameters) 
                            VALUES(?,?,?,?,?,?,?,?,NOW(),?,?);`

        db.query(sql, [therapyId, description, url, client_id, client_secret, app_key, type, defaultAccount, userId, additionalParameters], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            logger.error(error)
            reject(new Error('Error adding Integration courier to database: ' + error.message));
          }
          else {
            resolve(result);
          }
        });

      });
      return result;
    }
    catch (error) {
      logger.error(
        `An error occurred while save integration, error: ${error.message}`
      );
      throw error;
    }
  },

  addAttributeExtension: async function (attributeExtensionData, entityType, entityId) {
    try {
      if (attributeExtensionData && attributeExtensionData.length) {
        for (const attribute of attributeExtensionData) {
          const { attributeDefId, value } = attribute;

          await new Promise((resolve, reject) => {
            const checkSql = `SELECT COUNT(*) AS count FROM attributeExtension WHERE attributeDefId = ? AND entityType = ? AND entityId = ?`;

            db.query(checkSql, [attributeDefId, entityType, entityId], (checkError, checkResult) => {
              if (checkError) {
                reject(new Error('Error checking Attribute Extension in database: ' + checkError.message));
              } else {
                const count = checkResult[0].count;

                if (count > 0) {
                  const updateSql = `UPDATE attributeExtension SET value = ?, lastUpdateAt = NOW() WHERE attributeDefId = ? AND entityType = ? AND entityId = ?`;
                  db.query(updateSql, [value, attributeDefId, entityType, entityId], (updateError, updateResult) => {
                    if (updateError) {
                      reject(new Error('Error updating Attribute Extension in database: ' + updateError.message));
                    } else {
                      resolve(updateResult);
                    }
                  });
                } else {
                  const insertSql = `INSERT INTO attributeExtension (attributeDefId, value, entityType, entityId, lastUpdateAt) 
                                     VALUES (?, ?, ?, ?, NOW())`;
                  db.query(insertSql, [attributeDefId, value, entityType, entityId], (insertError, insertResult) => {
                    if (insertError) {
                      reject(new Error('Error adding Attribute Extension to database: ' + insertError.message));
                    } else {
                      resolve(insertResult);
                    }
                  });
                }
              }
            });
          });
        }

        return { success: true, message: 'Attribute extensions added/updated successfully' };
      }
    } catch (error) {
      logger.error(
        `An error occurred while save attribute extension, error: ${error.message}`
      );
      throw error;
    }
  },


  getIntegration: async function (therapyId, type) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = ` SELECT * FROM integration where therapyId=? AND type=?;`

        db.query(sql, [therapyId, type], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error getting Integration courier from database: ' + error.message));
          }
          else {
            resolve(result);
          }
        });

      });
      return result;
    }
    catch (error) {
      logger.error(
        `An error occurred while retrieving integration by therapy id: ${therapyId}, error: ${error.message}`
      );
      throw error;
    }
  },

  editIntegration: async function (id, courierData) {

    try {
      const { description, url, client_id, client_secret, app_key, type, defaultAccount, additionalParameters } = courierData
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE integration
                        SET description=?, url=?, client_id=?, client_secret=?,app_key=?, type=?,defaultAccount=?,additionalParameters=?, lastUpdateAt=NOW()
                        WHERE id= ?;`;

        db.query(sql, [description, url, client_id, client_secret, app_key, type, defaultAccount, additionalParameters, id], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error Updating integration courier to database: ' + error.message));
          }
          else {
            resolve(result);
          }
        });

      });
      return result;
    }
    catch (error) {
      logger.error(
        `An error occurred while update integration, error: ${error.message}`
      );
      throw error;
    }
  },

  updateAttributeOrdinal: async function (attributeDefId, move) {


    try {
      
      const result = await new Promise((resolve, reject) => {
        const sql = `CALL update_attribute_ordinal(?, ?);`;

        db.query(sql, [attributeDefId, move], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error Updating Attribute Ordinal: ' + error.message));
          }
          else {
            resolve(result);
          }
        });

      });
      return result;
    }
    catch (error) {
      logger.error(
        `An error occurred while Updating Attribute Ordinal, error: ${error.message}`
      );
      throw error;
    }
  },

  deleteIntegration: async function (integrationId) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `DELETE FROM integration WHERE id = ?`;
        db.query(sql, [integrationId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error deleting integration from database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while deleting integration, error: ${error.message}`
      );
      throw error;
    }
  },

  getIntegrationDetails: async function (integrationId) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM integration WHERE id = ?`;
        db.query(sql, [integrationId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error deleting integration from database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving integration details, error: ${error.message}`
      );
      throw error;
    }
  }
}

async function getTherapiesWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
}

async function getTherapyCount(condition) {
  count = await new Promise((resolve, reject) => {
    const sql = ` SELECT 
            count(*) as count
          FROM 
            therapy AS t 
         ${condition} ;`;

    db.query(sql, (error, result) => {
      if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

        reject(
          new Error("Error retrieving roles from database: " + error.message)
        );
      } else {
        resolve(result[0].count);
      }
    });
  });
  return count;
};



module.exports = TherapyService;
