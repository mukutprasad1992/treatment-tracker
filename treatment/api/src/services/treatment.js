const db = require("../config/database");
const treatmentStatusJSON = require("../config/all.treatment.statuses.json");
const _ = require("lodash");
const getJourney = require("../util/journey");
const TherapyService = require("./therapy");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const TreatmentService = {
  getAllTreatment: async function (filter, getAll = false) {
    const paging = filter.nolimit ? `` : await getTreatmentsWithPaging(filter);

    // For Data Segregation
    let dataSegregation = ``;

    if (filter.loginUser.superuser || getAll) {
      dataSegregation = ` FROM treatment t
                                INNER JOIN therapy th ON th.therapyId = t.therapyId 
                                INNER JOIN organization o ON o.organizationId = t.organizationId
                                INNER JOIN organization thorg ON thorg.organizationId = th.ownerOrgId `;
    } else if (filter.loginUser.securityLevel === "Therapy") {
      dataSegregation = `FROM therapyaccess ta
                                INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
                                INNER JOIN treatment t ON t.therapyId = d.therapyId
                                INNER JOIN therapy th ON th.therapyId = t.therapyId
                                INNER JOIN organization o ON o.organizationId = t.organizationId
                                INNER JOIN organization thorg ON thorg.organizationId = th.ownerOrgId
                                WHERE ta.userId = '${filter.loginUser.userId}' 
                                AND ta.status = 'approved'`;
    } else if (filter.loginUser.securityLevel === "Treatment") {
      dataSegregation = `FROM therapyaccess ta
                                INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
                                INNER JOIN treatment t ON t.therapyId = d.therapyId
                                INNER JOIN therapy th ON th.therapyId = t.therapyId
                                INNER JOIN user u ON u.userId = ta.userId AND u.ownerOrgId = t.organizationId 
                                INNER JOIN organization o ON o.organizationId = t.organizationId
                                INNER JOIN organization thorg ON thorg.organizationId = th.ownerOrgId
                            WHERE ta.userId = '${filter.loginUser.userId}' 
                                AND ta.status = 'approved'`;
    } else if (filter.loginUser.securityLevel === "Product") {
      dataSegregation = `FROM therapyaccess ta
                                INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
                                INNER JOIN treatment t ON t.therapyId = d.therapyId
                                INNER JOIN therapy th ON th.therapyId = t.therapyId
                                INNER JOIN order o ON o.treatmentId = t.treatmentId 
                                INNER JOIN drugproduct p ON p.orderId = o.orderId 
                                INNER JOIN organization o ON o.organizationId = t.organizationId
                                INNER JOIN organization thorg ON thorg.organizationId = th.ownerOrgId
	                            INNER JOIN user u ON u.userId = ta.userId AND u.ownerOrgId = p.organizationId 
                            WHERE ta.userId = '${filter.loginUser.userId}' AND ta.status = 'approved'`;
    }

    // Get Data
    const data = await new Promise((resolve, reject) => {
      const sql = ` SELECT t.*, th.name,th.treatmentJourneySteps, o.name as organizationName, thorg.name as therapyOrganizationName ,o.\`type\` as organizationType
                    ${dataSegregation}
                    ${paging} ;`;

      if (logger.isDebugEnabled()) {
        logger.debug(`Full Sql: ${sql}`, {
          sourceFile: __filename,
          line: getCurrentLine().line,
        });
      }
      db.query(sql, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error("Error retrieving roles from database: " + error.message)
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
        ? await getTreatmentCount(dataSegregation)
        : filter.totalcount;

    await Promise.all(
      data.map(async (item) => {
        const journeyStep = await getJourney(
          item.treatmentJourneySteps,
          item.status
        );
        item.journeyStages = journeyStep.stages;
      })
    );
    const result = {
      totalcount: totalcount,
      data: data,
    };
    return result;
  },

  add: async function (TreatmentData) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `
                    INSERT INTO treatment (
                        treatmentId,
                        therapyId,
                        organizationId,
                        subjectId,
                        patientId,
                        status,
                        enrollmentDate,
                        lastUpdateAt
                    ) 
                    VALUES(?,?,?,?,?,?,?,NOW());`;

        db.query(
          sql,
          [
            TreatmentData.treatmentId,
            TreatmentData.therapyId,
            TreatmentData.HCPOrganizationId,
            TreatmentData.subjectId,
            TreatmentData.patientId,
            JSON.stringify(TreatmentData.status),
            TreatmentData.enrollmentDate ?? new Date(),
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error adding treatment to database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      const treatmentResult = await new Promise((resolve, reject) => {
        const treatmentsql = ` SELECT treatmentId FROM treatment WHERE therapyId = ? ORDER BY lastUpdateAt DESC LIMIT 1;`;
        db.query(treatmentsql, [TreatmentData.therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      await TherapyService.addAttributeExtension(
        TreatmentData?.attributeExtension,
        "Treatment",
        result.insertId
      );
      return { result, treatmentResult };
    } catch (error) {
      logger.error(
        `An error occurred while save treatment, error: ${error.message}`
      );
      throw error;
    }
  },

  updateTreatmentStatus: async function (treatmentId, status) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                  UPDATE treatment SET status=?, lastUpdateAt=NOW() WHERE treatmentId = ?;`;
        db.query(
          Treatmentsql,
          [JSON.stringify(status), treatmentId],
          (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error while update the status in treatment: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          }
        );
      });
      return TreatmentResult;
    } catch (error) {
      logger.error(
        `An error occurred while update treatment, error: ${error.message}`
      );
      throw error;
    }
  },

  updateComment: async function (treatmentId, comments) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                  UPDATE treatment SET comments=?, lastUpdateAt=NOW() WHERE treatmentId = ?;`;
        db.query(Treatmentsql, [comments, treatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error while update the comment in treatment: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return TreatmentResult;
    } catch (error) {
      logger.error(
        `An error occurred while update comment, error: ${error.message}`
      );
      throw error;
    }
  },
  getAllShipment: async function () {
    try {
      const Result = await new Promise((resolve, reject) => {
        const Getsql = `
        SELECT *
FROM (
    (
        SELECT 
            t.therapyId, 
            t.treatmentId, 
            o.orderId, 
            t.subjectId, 
            t.patientId, 
            s.shipmentId, s.shipmentContent, s.sampleId, s.productOrderId, s.courierId, s.waybill, s.waybillUrl, s.trackingUrl, s.status, s.originSiteId, s.destinationSiteId, s.additionalNotes, s.schedulePickupDate, s.scheduleDeliveryDate, s.actualPickupDateTime, s.actualDeliveryDateTime, s.lastUpdateAt, 
            s.shipperContactName, s.shipperContactPhone, s.shipperContactEmail, s.consigneeContactName, s.consigneeContactPhone, s.consigneeContactEmail, s.packageInfo,   
            os.siteName AS shipperSiteName, 
            os.street1 AS shipperStreet1,
            os.street2 AS shipperStreet2,
            os.city AS shipperCity,
            os.state AS shipperState,
            os.zip AS shipperZip,
            os.country AS shipperCountry,
            ds.siteName AS consigneeSiteName,
            ds.street1 AS consigneeStreet1,
            ds.street2 AS consigneeStreet2,
            ds.city AS consigneeCity,
            ds.state AS consigneeState,
            ds.zip AS consigneeZip,
            ds.country AS consigneeCountry,
            c.courierName
        FROM shipment s
        JOIN drugproduct d ON s.productOrderId = d.productOrderId
        JOIN \`order\` o ON d.orderId = o.orderId
        JOIN treatment t ON o.treatmentId = t.treatmentId
        JOIN sitelocation os ON s.originSiteId = os.siteId
        JOIN sitelocation ds ON s.destinationSiteId = ds.siteId
        LEFT JOIN courier c ON c.id = s.courierId
        WHERE s.consigneeContactName IS NOT NULL
    )
    UNION
    (
        SELECT 
            t.therapyId, 
            t.treatmentId, 
            o.orderId, 
            t.subjectId, 
            t.patientId, 
            s.shipmentId, s.shipmentContent, s.sampleId, s.productOrderId, s.courierId, s.waybill, s.waybillUrl, s.trackingUrl, s.status, s.originSiteId, s.destinationSiteId, s.additionalNotes, s.schedulePickupDate, s.scheduleDeliveryDate, s.actualPickupDateTime, s.actualDeliveryDateTime, s.lastUpdateAt, 
            s.shipperContactName, s.shipperContactPhone, s.shipperContactEmail, s.consigneeContactName, s.consigneeContactPhone, s.consigneeContactEmail, s.packageInfo,  
            os.siteName AS shipperSiteName, 
            os.street1 AS shipperStreet1,
            os.street2 AS shipperStreet2,
            os.city AS shipperCity,
            os.state AS shipperState,
            os.zip AS shipperZip,
            os.country AS shipperCountry,
            ds.siteName AS consigneeSiteName,
            ds.street1 AS consigneeStreet1,
            ds.street2 AS consigneeStreet2,
            ds.city AS consigneeCity,
            ds.state AS consigneeState,
            ds.zip AS consigneeZip,
            ds.country AS consigneeCountry,
            c.courierName
        FROM shipment s
        JOIN sample ss ON s.sampleId = ss.sampleId
        JOIN drugproduct d ON ss.productOrderId = d.productOrderId
        JOIN \`order\` o ON d.orderId = o.orderId
        JOIN treatment t ON o.treatmentId = t.treatmentId
        JOIN sitelocation os ON s.originSiteId = os.siteId 
        JOIN sitelocation ds ON s.destinationSiteId = ds.siteId
        LEFT JOIN courier c ON c.id = s.courierId
        WHERE s.consigneeContactName IS NOT NULL
    )
) AS t
ORDER BY t.lastUpdateAt DESC;
      `;

        db.query(Getsql, (error, result) => {
          if (error) { 
            logger.error(error, {
              sourceFile: __filename,
              line: getCurrentLine().line,
            });
            reject(
              new Error(
                "Error retrieving Shipment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return Result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving  all shipment, error: ${error.message}`
      );
      throw error;
    }
  },

  verify: async function (TreatmentId) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                SELECT t.* FROM treatment t WHERE t.treatmentId = ?;`;
        db.query(Treatmentsql, [TreatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return TreatmentResult;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  getTreatment: async function (TreatmentId) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                SELECT t.*, th.phase, th.name, th.drugAvailabilityDelayDefault, sl.siteName ,th.productName,th.treatmentJourneySteps, o.name AS organizationName
                FROM treatment t
                LEFT JOIN therapy th ON th.therapyId = t.therapyId
                LEFT JOIN sitelocation sl ON sl.siteId = t.siteId
                LEFT JOIN organization o ON o.organizationId = t.organizationId
                WHERE t.treatmentId = ?;`;
        db.query(Treatmentsql, [TreatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      await Promise.all(
        TreatmentResult.map(async (item) => {
          const journeyStep = await getJourney(
            TreatmentResult[0]?.treatmentJourneySteps,
            TreatmentResult[0].status
          );
          item.journeySteps = journeyStep.steps;
          item.journeyStages = journeyStep.stages;
        })
      );

      return TreatmentResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving treatment, error: ${error.message}`
      );
      throw error;
    }
  },
  getReferenceId: async function (treatmentId) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                SELECT t.id AS auto_treatmentId, t.treatmentId, o.id AS auto_orderId, o.orderId, p.productOrderId, s.sampleId
                FROM treatment t
                LEFT JOIN \`order\` o ON o.treatmentId = t.treatmentId
                LEFT JOIN drugproduct p ON p.orderId = o.orderId
                LEFT JOIN sample s ON s.orderId = o.orderId
                WHERE t.treatmentId =  ? ;`;
        db.query(Treatmentsql, [treatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return TreatmentResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving  reference id for treatment id: ${treatmentId}, error: ${error.message}`
      );
      throw error;
    }
  },
  getTreatmentInfoOnly: async function (TreatmentId) {
    try {
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
        SELECT t.*, pi2.patientId, pi2.firstname, pi2.lastname, pi2.birthday, pi2.medicalId, o.coiNumber, th.name as 'therapyName'
	FROM treatment t 
		LEFT JOIN patientInfo pi2 ON t.patientId = pi2.patientId 
		LEFT JOIN \`order\` o ON o.treatmentId = t.treatmentId
		LEFT JOIN therapy th ON t.therapyId = th.therapyId 
	WHERE t.treatmentId = ?;`;
        db.query(Treatmentsql, [TreatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return TreatmentResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving  treatment info only, error: ${error.message}`
      );
      throw error;
    }
  },
  getPatientDetails: async function (patientId) {
    try {
      const patientResult = await new Promise((resolve, reject) => {
        const patientsql = `SELECT * FROM patientInfo pi2 WHERE pi2.patientId = ?;`;
        db.query(patientsql, [patientId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return patientResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving patient details, error: ${error.message}`
      );
      throw error;
    }
  },
};

async function getTreatmentsWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
}

async function getTreatmentCount(dataSegregation) {
  count = await new Promise((resolve, reject) => {
    const sql = `SELECT count(*) as count
                     ${dataSegregation};`;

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
}

// async function getJourney(therapySteps, treatmentStatus) {
//   const template = treatmentStatusJSON;

//   // Parse JSON strings to JavaScript objects
//   const templateArr = template;
//   const therapyStepsString = JSON.stringify(therapySteps);
//   const therapyStepsArr = JSON.parse(therapyStepsString);

//   // Create a Set of steps from therapySteps for quick lookup
//   const therapyStepsMap = new Map(
//     therapyStepsArr.map((step) => [step.step, step])
//   );

//   // Merge and add `used: true` property if step exists in therapySteps
//   const mergedResult = templateArr.map((templateStep) => {
//     const therapyStep = therapyStepsMap.get(templateStep.step);

//     if (therapyStep) {
//       // If the step is found in therapySteps, add used, approval, and signature properties
//       return {
//         ...templateStep,
//         used: true,
//         approval: therapyStep.approval,
//         signature: therapyStep.signature,
//       };
//     } else {
//       // If the step is not found in therapySteps, just add used: false
//       return {
//         ...templateStep,
//         used: false,
//         approval: false,
//         signature: false,
//       };
//     }
//   });

//   const treatmentStatusSeq =
//     mergedResult.find((item) => item.step === treatmentStatus?.step)?.seq || -1;

//   const updatedResult = mergedResult.map((item) => {
//     let status = 0; // default status

//     if (item.used) {
//       if (item.seq === treatmentStatusSeq) {
//         status = treatmentStatus.status;
//       } else if (item.seq < treatmentStatusSeq) {
//         status = 30;
//       } else if (item.seq > treatmentStatusSeq) {
//         status = 5;
//       }
//     }

//     return { ...item, status };
//   });

//   const treatmentSteps = updatedResult.map((item) => {
//     if (treatmentStatus?.status === 30 && item.seq > treatmentStatusSeq) {
//       // Find the next step with status = 5
//       const nextStep = updatedResult.find(
//         (nextItem) => nextItem.seq > treatmentStatusSeq && nextItem.status === 5
//       );
//       if (nextStep && nextStep.seq === item.seq) {
//         // Update the status of the next step to 10
//         return { ...item, status: 10 };
//       }
//     }
//     return item;
//   });

//   const treatmentStages = _(treatmentSteps)
//     .groupBy("stage") // Group by stage
//     .mapValues((stageItems) => {
//       const usedItems = stageItems.filter((item) => item.used);
//       const statuses = usedItems.map((item) => item.status);
//       const hasUsed = stageItems.some((item) => item.used);

//       if (!hasUsed) {
//         return 0;
//       } else if (statuses.some((status) => status === 40)) {
//         return 40;
//       } else if (hasUsed && statuses.every((status) => status === 30)) {
//         return 30;
//       } else if (hasUsed && statuses.every((status) => status === 5)) {
//         return 5;
//       } else if (hasUsed && statuses.some((status) => status >= 20)) {
//         return 20;
//       } else if (hasUsed && statuses.some((status) => status >= 10)) {
//         return 10;
//       } else {
//         return -1;
//       }
//     })
//     .map((status, stage) => ({ stage, status })) // Convert to array of objects with stage and status
//     .value();

//   return {
//     steps: treatmentSteps,
//     stages: treatmentStages,
//   };
// };

module.exports = TreatmentService;
