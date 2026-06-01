const db = require("../config/database");
const userService = require("../services/user");
const EmailNotificationService = require("../services/email-notification");
const NotificationService = require("../services/notifications");
const generateCoI = require("./generateCoI");
const moment = require("moment");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;
const axios = require("axios");
const CourierService = require("../services/courier");
const TherapyService = require("./therapy");
const { log } = require("winston");
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

const orderService = {
  getAllOrders: async function (filter) {
    try {
      const paging = filter.nolimit ? `` : await getOrdersWithPaging(filter);

      const data = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM \`order\` ${paging}`;
        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving orders from database: " + error.message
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
        filter.totalcount === -1 ? await getOrderCount() : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving orders from database, error: ${error.message}`
      );
      throw error;
    }
  },

  formatDate: async function (date) {
    return moment(date).format(DATE_FORMAT );
  },

  add: async function (orderData) {
    try {
      const identifier = await generateCoI();
      const format_scheduleCollectionDate = orderData.scheduleCollectionDate
        ? await moment(orderData.scheduleCollectionDate).format(DATE_FORMAT)
        : null;
      const format_estimatedDrugDeliveryDate =
        orderData.estimatedDrugDeliveryDate
          ? await moment(orderData.estimatedDrugDeliveryDate).format(
            DATE_FORMAT
          )
          : null;
      const format_targetInfusionDate = orderData.targetInfusionDate
        ? await moment(orderData.targetInfusionDate).format(DATE_FORMAT)
        : null;

      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO \`order\` (orderId,treatmentId, type ,orderDate,orderStatus, sampleCollectionSiteId, drugDeliverySiteId,coiNumber, estimateInfusionDate,actualProductArrivalDate,targetCompletionDate,actualInfusionDate,estimateProductArrivalDate , lastUpdateAt) 
                            VALUES(?,?, ?, ?, ?,?,?,?,?,?,?, ?, NOW(),NOW());`;

        db.query(
          sql,
          [
            orderData?.orderId ?? "",
            orderData.treatmentId,
            "Product",
            orderData.orderDate,
            orderData.orderStatus,
            orderData.collectionLocation,
            orderData.deliveryLocation,
            identifier,
            format_scheduleCollectionDate,
            format_estimatedDrugDeliveryDate,
            format_targetInfusionDate,
            null,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = ` SELECT orderId FROM  \`order\` WHERE treatmentId = ? and type=? and orderDate = ? ORDER BY lastUpdateAt DESC;`;
        db.query(
          ordersql,
          [orderData.treatmentId, "Product", orderData.orderDate],
          (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error retrieving Order from database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      const drugProductResult = await new Promise((resolve, reject) => {
        const sql = `INSERT INTO \`drugproduct\` (productName,orderId,organizationId,manufacturer,batchId,manufactureStartDate,productReadyDate,productExpiryDate,lastUpdateAt)
                            VALUES(?,?,?,?,?,?,?,?,NOW())`;

        db.query(
          sql,
          [
            orderData.productName,
            orderResult[0].orderId,
            orderData.organizationId,
            // TODO: should the following be orderData.manufacturer.organizationId?
            // the orderData object on update has the full organization info instead of just the id.
            orderData.manufacturer,
            orderData.productBatchId,
            null,
            null,
            null,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding product to database: " + error.message)
              );
            } else {
              resolve(result.insertId);
            }
          }
        );
      });

      // if sampleType is null, skip the sample creation as it is a valid allogeneic order
      if (orderData.sampleType) {
        await new Promise((resolve, reject) => {
          const sql = `INSERT INTO \`sample\` (orderId,productOrderId,collectionSiteId,sampleType,sampleUsage,collectionDetails ,scheduleCollectionDate,actualCollectionDate,lastUpdateAt)
                VALUES (?,?,?,?,?,?, NOW(), NOW(), NOW());`;

          db.query(
            sql,
            [
              orderResult[0].orderId,
              drugProductResult,
              orderData.collectionLocation,
              orderData.sampleType,
              "Raw",
              null,
            ],
            async (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error("Error adding sample to database: " + error.message)
                );
              } else {
                resolve(result);
              }
            }
          );
        });
      }
      await TherapyService.addAttributeExtension(
        orderData?.attributeExtension,
        "Order",
        orderResult[0].orderId
      );
      return { result, orderResult };
    } catch (error) {
      logger.error(
        `An error occurred while adding sample to database, error: ${error.message}`
      );
      throw error;
    }
  },
  coiReport: async function (coiData) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `SELECT
    t.treatmentId,
    t.therapyId,
    o.coiNumber,
    t.patientId,
    t.treatmentId,
    s.sampleId,
    s.sampleType,
    s.collectionSiteId, -- 'Collection Location'
    fn_getLocation(s.collectionSiteId) AS 'Collection Location',
    s.scheduleCollectionDate,
    ssh.originSiteId AS 'Sample_Shipment_Pickup_Location_Id',
    fn_getLocation(ssh.originSiteId) AS 'Sample_Shipment_Pickup_Location',
    ssh.schedulePickupDate AS 'Sample_Schedule_Pickup_Date',
    ssh.destinationSiteId AS 'Sample_Delivery_Location_Id',
    fn_getLocation(ssh.destinationSiteId) AS 'Sample_Delivery_Location',
    ssh.scheduleDeliveryDate AS 'Sample_Schedule_Delivery_Date',
    p.batchId,
    p.manufacturer,
    p.productReadyDate,
    psh.originSiteId AS 'Product_Shipment_Pickup_Location_Id',
    fn_getLocation(psh.originSiteId) AS 'Product_Shipment_Pickup_Location',
    psh.schedulePickupDate AS 'Product_Schedule_Pickup_Date',
    psh.destinationSiteId AS 'Product_Delivery_Location_Id',
    fn_getLocation(psh.destinationSiteId) AS 'Product_Delivery_Location',
    psh.scheduleDeliveryDate AS 'Product_Schedule_Delivery_Date'
FROM 
    treatment t
INNER JOIN 
    \`order\` o ON o.treatmentId = t.treatmentId
LEFT JOIN 
    sample s ON s.orderId = o.orderId
LEFT JOIN 
    shipment ssh ON ssh.shipmentContent = 'Sample' AND ssh.sampleId = s.sampleId
LEFT JOIN 
    drugproduct p ON p.orderId = o.orderId
LEFT JOIN 
    shipment psh ON psh.shipmentContent = 'Product' AND psh.productOrderId = p.productOrderId
WHERE 
    o.coiNumber = ? 
    AND t.therapyId = ? 
    AND t.patientId = ?;`;

        db.query(
          sql,
          [coiData?.coiNumber, coiData?.therapyId, coiData?.patientId],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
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
        `An error occurred while adding order to database, error: ${error.message}`
      );
      throw error;
    }
  },
  coiReport: async function (coiData) {
    let patientAndSubjectCondition = ``;
    if (coiData.patientId) {
      patientAndSubjectCondition = ` AND t.patientId = '${coiData.patientId}' `;
    }
    if (coiData?.subjectId) {
      patientAndSubjectCondition = ` AND t.subjectId = '${coiData.subjectId}' `;
    }

    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `SELECT
    t.treatmentId,
    t.therapyId,
    o.coiNumber,
    t.patientId,
    t.subjectId,
    s.sampleId,
    s.sampleType,
    s.collectionSiteId,
    fn_getLocation(s.collectionSiteId) AS 'collectionLocation',
    s.scheduleCollectionDate,
    fn_getLocation(ssh.originSiteId) AS 'samplePickUpLocation',
    ssh.schedulePickupDate AS 'sampleSchedulePickUpDate',
    fn_getLocation(ssh.destinationSiteId) AS 'sampleDeliveryLocation',
    ssh.scheduleDeliveryDate AS 'sampleScheduleDeliveryDate',
    p.batchId,
    p.manufacturer,
    p.productReadyDate,
    fn_getLocation(psh.originSiteId) AS 'productPickUpLocation',
    psh.schedulePickupDate AS 'productSchedulePickUpDate',
    fn_getLocation(psh.destinationSiteId) AS 'productDeliveryLocation',
    psh.scheduleDeliveryDate AS 'productScheduleDeliveryDate',
    th.phase,th.modalitySubType
FROM 
    treatment t
INNER JOIN 
    \`order\` o ON o.treatmentId = t.treatmentId
LEFT JOIN 
    sample s ON s.orderId = o.orderId
LEFT JOIN 
    shipment ssh ON ssh.shipmentContent = 'Sample' AND ssh.sampleId = s.sampleId
LEFT JOIN 
    drugproduct p ON p.orderId = o.orderId
LEFT JOIN 
    shipment psh ON psh.shipmentContent = 'Product' AND psh.productOrderId = p.productOrderId
LEFT JOIN 
    therapy th ON th.therapyId = t.therapyId
WHERE 
    o.coiNumber = ? 
    AND t.therapyId = ? 
    ${patientAndSubjectCondition} ; `;

        db.query(
          sql,
          [coiData?.coiNumber, coiData?.therapyId],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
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
        `An error occurred while adding order to database, error: ${error.message}`
      );
      throw error;
    }
  },

  getCoiListOfTreatment: async function (coiData) {
    let patientAndSubjectCondition = ``;

    if (logger.isDebugEnabled()) {
      logger.debug("coiData--> " + JSON.stringify(coiData));
    }
    if (coiData?.patientId) {
      patientAndSubjectCondition = ` AND t.patientId = '${coiData.patientId}' `;
    }
    if (coiData?.subjectId) {
      patientAndSubjectCondition = ` AND t.subjectId = '${coiData.subjectId}' `;
    }
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `SELECT o.coiNumber AS coiNumber, o.treatmentId, t.patientId
          FROM treatment t INNER JOIN 
          \`order\` o ON o.treatmentId = t.treatmentId WHERE t.therapyId = ? 
          ${patientAndSubjectCondition} ;`;

        if (logger.isDebugEnabled()) {
          logger.debug("Get SQLL: " + sql);
        }
        db.query(sql, [coiData?.therapyId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding order to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while adding the order to the list of treatments, error: ${error.message}`
      );
      throw error;
    }
  },

  edit: async function (id, orderData) {
    try {
      const identifier = generateCoI();
      const format_scheduleCollectionDate = orderData.estimateInfusionDate
        ? moment(orderData.estimateInfusionDate).format(DATE_FORMAT)
        : null;
      const format_estimatedDrugDeliveryDate =
        orderData.estimatedDrugDeliveryDate
          ? moment(orderData.estimatedDrugDeliveryDate).format(DATE_FORMAT)
          : null;
      const format_targetInfusionDate = orderData.targetInfusionDate
        ? moment(orderData.targetInfusionDate).format(DATE_FORMAT)
        : null;
      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE \`order\` 
                        SET orderId=?, treatmentId=?, type=?, orderDate=?, orderStatus=?, sampleCollectionSiteId=?,drugDeliverySiteId=?,coiNumber=?, estimateInfusionDate=?,actualProductArrivalDate=?,actualInfusionDate=?, targetCompletionDate=?,estimateProductArrivalDate=NOW() ,lastUpdateAt=NOW()
                        WHERE orderId= ?;`;

        db.execute(
          sql,
          [
            id,
            orderData.treatmentId,
            "Product",
            orderData.orderDate,
            orderData.orderStatus,
            !orderData["collectionLocation"]
              ? null
              : orderData["collectionLocation"],
            orderData.drugDeliverySiteId,
            identifier,
            format_scheduleCollectionDate,
            format_estimatedDrugDeliveryDate,
            null,
            format_targetInfusionDate,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      await new Promise((resolve, reject) => {
        const sql = `UPDATE \`drugproduct\`
                       SET productName=?,orderId=?,organizationId=?,manufacturer=?,batchId=?,lastUpdateAt=NOW() WHERE orderId=?`;

        db.execute(
          sql,
          [
            orderData.productName,
            id,
            orderData.organizationId,
            // TODO: should the following be orderData.manufacturer.organizationId?
            // at this point, the orderData object contains the full organization info instead of just the id.
            orderData.manufacturer,
            orderData.productBatchId,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      await new Promise((resolve, reject) => {
        const sql = `UPDATE \`sample\` 
                        SET orderId=?,productOrderId=?,collectionSiteId=?,sampleType=?,sampleUsage=?,collectionDetails=?,lastUpdateAt=NOW() WHERE orderId=?`;

        db.execute(
          sql,
          [
            id,
            orderData.productOrderId,
            !orderData["collectionLocation"]
              ? null
              : orderData["collectionLocation"],
            orderData.sampleType,
            "Raw",
            null,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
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
        `An error occurred while update order to database, error: ${error.message}`
      );
      throw error;
    }
  },

  updateInfuisondate: async function (id, orderData) {
    try {
      const format_infusionDate = orderData.actualInfusionDate
        ? await moment(orderData.actualInfusionDate).format(DATE_FORMAT)
        : null;

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE \`order\` 
                        SET actualInfusionDate=?,lastUpdateAt=NOW() WHERE orderId= ?;`;

        db.execute(sql, [format_infusionDate, id], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding order to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while update order infusion date, error: ${error.message}`
      );
      throw error;
    }
  },

  addManufactureDrug: async function (id, manufactureDrugData, productOrderId) {
    try {
      const format_manufactureStartDate =
        (await manufactureDrugData.manufactureStartDate)
          ? moment(manufactureDrugData.manufactureStartDate).format(
            DATE_FORMAT
          )
          : null;
      const format_productReadyDate =
        (await manufactureDrugData.productReadyDate)
          ? moment(manufactureDrugData.productReadyDate).format(DATE_FORMAT)
          : null;
      const format_productExpiryDate =
        (await manufactureDrugData.productExpiryDate)
          ? moment(manufactureDrugData.productExpiryDate).format(DATE_FORMAT)
          : null;
      const format_manufactureEndDate =
        (await manufactureDrugData.manufactureEndDate)
          ? moment(manufactureDrugData.manufactureEndDate).format(DATE_FORMAT)
          : null;

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE drugproduct SET manufactureStartDate=?,productReadyDate=?,productExpiryDate=?,manufactureEndDate=?, batchId=?, lastUpdateAt=NOW() WHERE orderId=?`;

        db.execute(
          sql,
          [
            format_manufactureStartDate,
            format_productReadyDate,
            format_productExpiryDate,
            format_manufactureEndDate,
            manufactureDrugData.productBatchId,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      await TherapyService.addAttributeExtension(
        manufactureDrugData?.attributeExtension,
        "Product",
        productOrderId
      );
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while save order manufaturing for drug, error: ${error.message}`
      );
      throw error;
    }
  },

  updateShipmentBySampleId: async function (id, shipmentData) {
    try {
      const format_actualPickupDateTime = moment(
        shipmentData.actualPickupDateTime
      ).format(DATE_FORMAT);
      const format_actualDeliveryDateTime = moment(
        shipmentData.actualDeliveryDateTime
      ).format(DATE_FORMAT);

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE shipment 
                        SET actualDeliveryDateTime=?,actualPickupDateTime=?,lastUpdateAt=NOW() WHERE sampleId=?`;

        db.execute(
          sql,
          [format_actualDeliveryDateTime, format_actualPickupDateTime, id],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      await TherapyService.addAttributeExtension(
        shipmentData?.attributeExtension,
        "Shipment",
        shipmentData.sampleShipmentId
      );
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while updating the order shipment for the sample, error: ${error.message}`
      );
      throw error;
    }
  },

  updateShipmentByProductId: async function (id, shipmentData) {
    try {
      const format_actualPickupDateTime = await moment(
        shipmentData.actualPickupDateTime
      ).format(DATE_FORMAT);
      const format_actualDeliveryDateTime = await moment(
        shipmentData.actualDeliveryDateTime
      ).format(DATE_FORMAT);

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE shipment 
                        SET actualDeliveryDateTime=?,actualPickupDateTime=?,lastUpdateAt=NOW() WHERE productOrderId=?`;

        db.execute(
          sql,
          [format_actualDeliveryDateTime, format_actualPickupDateTime, id],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });
      await TherapyService.addAttributeExtension(
        shipmentData?.attributeExtension,
        "Shipment",
        shipmentData.productShipmentID
      );
      return result;
    } catch (error) {
      logger.error(
        `An error occurred while updating the order shipment for the product, error: ${error.message}`
      );
      throw error;
    }
  },

  updateShipmentBySample: async function (id, shipmentData) {
    try {
      const format_actualPickupDateTime = moment(
        shipmentData.actualPickupDateTime
      ).format(DATE_FORMAT);
      const format_actualDeliveryDateTime = moment(
        shipmentData.actualDeliveryDateTime
      ).format(DATE_FORMAT);

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE shipment 
                        SET actualDeliveryDateTime=?,actualPickupDateTime=?,lastUpdateAt=NOW() WHERE sampleId=?`;

        db.execute(
          sql,
          [format_actualDeliveryDateTime, format_actualPickupDateTime, id],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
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
        `An error occurred while updating the order shipment for the sample, error: ${error.message}`
      );
      throw error;
    }
  },

  updateShipmentByProduct: async function (id, shipmentData) {
    try {
      const format_actualPickupDateTime = await moment(
        shipmentData.actualPickupDateTime
      ).format(DATE_FORMAT);
      const format_actualDeliveryDateTime = await moment(
        shipmentData.actualDeliveryDateTime
      ).format(DATE_FORMAT);

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE shipment 
                        SET actualDeliveryDateTime=?,actualPickupDateTime=?,lastUpdateAt=NOW() WHERE productOrderId=?`;

        db.execute(
          sql,
          [format_actualDeliveryDateTime, format_actualPickupDateTime, id],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding order to database: " + error.message)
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
        `An error occurred while updating the order shipment for the product, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrder: async function (orderId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = ` SELECT * FROM  \`order\` WHERE orderId = ? ;`;
        db.query(ordersql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Order from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the order, error: ${error.message}`
      );
      throw error;
    }
  },

  getBatch: async function (batchId) {
    try {
      const batchResult = await new Promise((resolve, reject) => {
        const batchsql = ` SELECT * FROM  drugproduct WHERE batchId = ? ;`;
        db.query(batchsql, [batchId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Batch from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return batchResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the batch, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrderByTreatmentId: async function (treatmentId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = `
          SELECT 
              o.id, o.orderId, o.treatmentId, o.\`type\`, o.orderDate, o.orderStatus, o.coiNumber, o.targetCompletionDate, o.estimateProductArrivalDate, o.estimateInfusionDate, o.actualProductArrivalDate, o.actualInfusionDate, o.sampleCollectionSiteId, o.drugDeliverySiteId, o.workId, o.lastUpdateAt
            , s.sampleId, s.productOrderId, s.collectionSiteId, s.sampleType, s.sampleUsage, s.scheduleCollectionDate, s.actualCollectionDate, s.collectionDetails
            , so.siteName AS originSiteName, sd.siteName AS destinationSiteName,dp.organizationId,dp.manufacturer,dp.batchId,dp.productName,dp.manufactureStartDate,dp.manufactureEndDate,dp.productReadyDate,dp.productExpiryDate 
          FROM \`order\` o
            LEFT JOIN sitelocation so ON so.siteId = o.sampleCollectionSiteId
            LEFT JOIN sitelocation sd ON sd.siteId = o.drugDeliverySiteId
            LEFT JOIN drugproduct dp ON dp.orderID = o.orderId
            LEFT JOIN sample s ON s.orderID = o.orderId
          WHERE o.treatmentId = ?;
        `;

        db.query(ordersql, [treatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Order from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the order for the treatment, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrderByOrderId: async function (orderId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = `
          SELECT o.*,s.*, so.siteName AS originSiteName, sd.siteName AS destinationSiteName,dp.organizationId,dp.manufacturer,dp.batchId,dp.productName,dp.manufactureStartDate,dp.productReadyDate,dp.productExpiryDate FROM \`order\` o
          INNER JOIN sitelocation so ON so.siteId = o.sampleCollectionSiteId
          INNER JOIN sitelocation sd ON sd.siteId = o.drugDeliverySiteId
          INNER JOIN drugproduct dp ON dp.orderID = o.orderId
          INNER JOIN sample s ON s.orderID = o.orderId
          WHERE o.orderId = ?;
        `;

        db.query(ordersql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Order from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the order for the orderID: ${orderId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getOrderAndTreatmentByOrderId: async function (orderId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = `
          SELECT t.*, o.*, s.*, so.siteName AS originSiteName, sd.siteName AS destinationSiteName,dp.productOrderId,  dp.batchId AS batchId, dp.productName AS productName,dp.organizationId,dp.manufacturer
          FROM \`order\` o
          INNER JOIN treatment t ON t.treatmentId = o.treatmentId
          INNER JOIN sitelocation so ON so.siteId = o.sampleCollectionSiteId
          INNER JOIN sitelocation sd ON sd.siteId = o.drugDeliverySiteId
          INNER JOIN drugproduct as dp ON dp.orderId = o.orderId
          INNER JOIN sample s ON s.orderID = o.orderId
         WHERE o.orderId = ? ;`;

        db.query(ordersql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Order from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the order and treatment for the specified Order ID: ${orderId}, error: ${error.message}`
      );
      throw error;
    }
  },

  submitOrder: async function (OrderRequestsData) {
    try {
      const { treatmentId, organizationId, orderId, loginUser } =
        OrderRequestsData;
      if (logger.isDebugEnabled()) {
        logger.debug(`OrderRequestsData: ${JSON.stringify(OrderRequestsData)}`);
        logger.debug(`OrderRequestsData.organizationId: ${organizationId}`, {
          sourceFile: __filename,
          line: getCurrentLine().line,
        });
      }
      const approver = await userService.getOrderApproverByOrg(organizationId);

      if (approver && Object.keys(approver).length === 0) {
        logger.error(
          `No approver available for Organization ID: ${organizationId}`
        );
        throw new Error("The approver is not available in the organization.");
      }

      if (logger.isDebugEnabled()) {
        logger.debug(
          "approver.userId: " + approver.userId + " + orderId: " + orderId
        );
      }
      let workId = await new Promise((resolve, reject) => {
        const sql = ` CALL save_orderApprovalRequest(?, ?); `;

        db.query(sql, [approver.userId, orderId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            logger.error(
              `Database error while saving order approval request: ${error.message}`
            );
            reject(
              new Error(
                "Error adding Order Request to database: " + error.message
              )
            );
          } else {
            logger.info(
              `Order approval request saved successfully for Order ID: ${orderId}`
            );
            resolve(result);
          }
        });
      });

      workId = workId[0][0]._workId;
      logger.info(`Generated Work ID: ${workId} for Order ID: ${orderId}`);

      try {
        if (workId) {
          await EmailNotificationService.orderApprovalRequestEmail(workId);
          logger.info(`Approval request email sent for Work ID: ${workId}`);
        }
      } catch (emailError) {
        logger.error(
          `Error sending approval request email for Work ID: ${workId}: ${emailError.message}`
        );
        throw new Error(
          `Failed to send email notification for Work ID: ${workId}, Error: ${emailError.message}`
        );
      }

      try {
        if (workId) {
          await NotificationService.addTherapyRequestLogs(workId);
          logger.info(`Therapy request added for Work ID: ${workId}`);
        }
      } catch (notificationError) {
        logger.error(
          `Error adding therapy request for Work ID: ${workId}: ${notificationError.message}`
        );
        throw new Error(
          `Failed to add therapy request for Work ID: ${workId}, Error: ${notificationError.message}`
        );
      }

      return workId;
    } catch (error) {
      logger.error(
        `An error occurred while submit order, error: ${error.message}`
      );
      throw error;
    }
  },

  saveShipment: async function (shipmentData) {
    try {
      const drugProductData = await new Promise((resolve, reject) => {
        const drugProducthsql = ` SELECT * FROM  drugproduct WHERE orderId = ? ;`;
        db.query(drugProducthsql, [shipmentData.orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Batch from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      const result = await new Promise((resolve, reject) => {
        const sql = `
        INSERT INTO shipment (
          productOrderId, shipmentId, shipmentContent, sampleId, courierId, wayBill,
          trackingUrl, status, originSiteId, destinationSiteId, additionalNotes,
          schedulePickupDate, scheduleDeliveryDate, actualPickupDateTime,
          actualDeliveryDateTime, lastUpdateAt
        ) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW());
      `;

        db.query(
          sql,
          [
            drugProductData[0]?.productOrderId,
            shipmentData.shipmentId,
            shipmentData.shipmentContent,
            shipmentData.sampleId,
            shipmentData.courierId,
            shipmentData.wayBill,
            shipmentData.trackingUrl,
            shipmentData.status,
            shipmentData.originSiteId,
            shipmentData.destinationSiteId,
            shipmentData.additionalNotes,
            shipmentData.schedulePickupDate,
            shipmentData.scheduleDeliveryDate,
            shipmentData.actualPickupDateTime,
            shipmentData.actualDeliveryDateTime,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding shipment to database: " + error.message)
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
        `An error occurred while save shipment, error: ${error.message}`
      );
      throw error;
    }
  },

  getDrugProductDetailsByOrderId: async function (orderId) {
    try {
      const drugProductData = await new Promise((resolve, reject) => {
        const drugProducthsql = ` SELECT * FROM  drugproduct WHERE orderId = ? ;`;
        db.query(drugProducthsql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Batch from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return drugProductData;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the drug product details, error: ${error.message}`
      );
      throw error;
    }
  },

  getShipment: async function (shipmentId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = ` SELECT * FROM  shipment WHERE shipmentId = ? ;`;
        db.query(ordersql, [shipmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving shipment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the shipment, error: ${error.message}`
      );
      throw error;
    }
  },

  shipmentByOrderId: async function (productOrderId) {
    try {
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = ` SELECT * FROM shipment WHERE productOrderId  = ? ;`;
        db.query(ordersql, [productOrderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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

      return orderResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the shipment by order id: ${productOrderId}, error: ${error.message}`
      );
      throw error;
    }
  },
  saveBookSampleShipment: async function (shipmentData) {
    try {
      let result;
      if (shipmentData.shipmentId) {
        // Update existing shipment
        result = await new Promise((resolve, reject) => {
          const sql = `
                UPDATE shipment 
                SET 
                    shipmentContent = ?, 
                    sampleId = ?, 
                    courierId = ?, 
                    originSiteId = ?, 
                    destinationSiteId = ?, 
                    additionalNotes = ?, 
                    schedulePickupDate = ?, 
                    scheduleDeliveryDate = ?, 
                    shipperContactName = ?,
                    shipperContactPhone = ?,
                    shipperContactEmail = ?,
                    consigneeContactName = ?,
                    consigneeContactPhone = ?,
                    consigneeContactEmail = ?,
                    packageInfo=?,
                    lastUpdateAt = NOW()
                WHERE 
                    shipmentId = ?;`;

          db.query(
            sql,
            [
              shipmentData.Content,
              shipmentData.sampleId,
              shipmentData.courierId,
              shipmentData.pickSiteId,
              shipmentData.deliverySiteId,
              shipmentData.shippinginstructions,
              shipmentData.SchedulePickupDate,
              shipmentData.ScheduleDeliveryDate,
              shipmentData.shipperContactName,
              shipmentData.shipperContactPhone,
              shipmentData.shipperContactEmail,
              shipmentData.consigneeContactName,
              shipmentData.consigneeContactPhone,
              shipmentData.consigneeContactEmail,
              JSON.stringify(shipmentData.packageInfo),
              shipmentData.shipmentId, // Use the shipmentId for updating
            ],
            (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error(
                    "Error updating shipment in database: " + error.message
                  )
                );
              } else {
                resolve(result);
              }
            }
          );
        });
      } else {
        // Insert new shipment
        result = await new Promise((resolve, reject) => {
          const sql = `
                INSERT INTO shipment (
                    shipmentContent,
                    sampleId,
                    courierId,
                    originSiteId,
                    destinationSiteId,
                    additionalNotes,
                    schedulePickupDate,
                    scheduleDeliveryDate,
                    shipperContactName,
                    shipperContactPhone,
                    shipperContactEmail,
                    consigneeContactName,
                    consigneeContactPhone,
                    consigneeContactEmail,
                    packageInfo,
                    lastUpdateAt
                ) 
                VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW());`;

          db.query(
            sql,
            [
              shipmentData.Content,
              shipmentData.sampleId,
              shipmentData.courierId,
              shipmentData.pickSiteId,
              shipmentData.deliverySiteId,
              shipmentData.shippinginstructions,
              shipmentData.SchedulePickupDate,
              shipmentData.ScheduleDeliveryDate,
              shipmentData.shipperContactName,
              shipmentData.shipperContactPhone,
              shipmentData.shipperContactEmail,
              shipmentData.consigneeContactName,
              shipmentData.consigneeContactPhone,
              shipmentData.consigneeContactEmail,
              JSON.stringify(shipmentData.packageInfo),
            ],
            (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error(
                    "Error adding shipment to database: " + error.message
                  )
                );
              } else {
                resolve(result);
              }
            }
          );
        });
      }

      await TherapyService.addAttributeExtension(
        shipmentData?.attributeExtension,
        "Shipment",
        result.insertId
      );

      let getShipmentDetailsAfterSave = await new Promise((resolve, reject) => {
        const sql = `SELECT *, s.sampleType as sampleType FROM shipment sh LEFT JOIN sample s ON s.sampleId = sh.sampleId WHERE sh.sampleId = ? ORDER BY 1 DESC;`;

        db.query(sql, [shipmentData.sampleId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding shipment to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return { save: result, shipmentDetails: getShipmentDetailsAfterSave };
    } catch (error) {
      logger.error(
        `An error occurred while save book sample shipment, error: ${error.message}`
      );
      throw error;
    }
  },
  getDetailsBySiteId: async function (siteId) {
    try {
      const getSiteDetails = await new Promise((resolve, reject) => {
        const siteIdSql = `SELECT sl.siteId, sl.siteName, sl.street1, sl.street2, sl.city, sl.state, sl.zip, sl.country FROM sitelocation sl WHERE siteId = ?;`;
        db.query(siteIdSql, [siteId], (error, result) => {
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

      return getSiteDetails;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the site details for site id: ${siteId}, error: ${error.message}`
      );
      throw error;
    }
  },

  saveBookProductShipment: async function (shipmentData) {
    try {
      let result;
      if (shipmentData.productShipmentId) {
        // Update existing shipment
        result = await new Promise((resolve, reject) => {
          const sql = `
                UPDATE shipment 
                SET 
                    shipmentContent = ?,
                    productOrderId = ?, 
                    courierId = ?, 
                    originSiteId = ?, 
                    destinationSiteId = ?, 
                    additionalNotes = ?, 
                    schedulePickupDate = ?, 
                    scheduleDeliveryDate = ?, 
                    shipperContactName = ?,
                    shipperContactPhone = ?,
                    shipperContactEmail = ?,
                    consigneeContactName = ?,
                    consigneeContactPhone = ?,
                    consigneeContactEmail = ?,
                    packageInfo=?,
                    lastUpdateAt = NOW()
                WHERE 
                    shipmentId = ?;`;

          db.query(
            sql,
            [
              shipmentData.shipmentContent,
              shipmentData.productOrderId,
              shipmentData.courierId,
              shipmentData.PickSiteId,
              shipmentData.deliverySiteId,
              shipmentData.additionalNotes,
              shipmentData.SchedulePickupDate,
              shipmentData.ScheduleDeliveryDate,
              shipmentData.shipperContactName,
              shipmentData.shipperContactPhone,
              shipmentData.shipperContactEmail,
              shipmentData.consigneeContactName,
              shipmentData.consigneeContactPhone,
              shipmentData.consigneeContactEmail,
              JSON.stringify(shipmentData.packageInfo),
              shipmentData.productShipmentId, // Use the shipmentId for updating
            ],
            (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error(
                    "Error updating shipment in database: " + error.message
                  )
                );
              } else {
                resolve(result);
              }
            }
          );
        });
      } else {
        // Insert new shipment
        result = await new Promise((resolve, reject) => {
          const sql = `
                INSERT INTO shipment (
                    shipmentContent,
                    productOrderId,
                    courierId,
                    originSiteId,
                    destinationSiteId,
                    additionalNotes,
                    schedulePickupDate,
                    scheduleDeliveryDate,
                    shipperContactName,
                    shipperContactPhone,
                    shipperContactEmail,
                    consigneeContactName,
                    consigneeContactPhone,
                    consigneeContactEmail,
                    packageInfo,
                    lastUpdateAt
                ) 
                VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW());`;

          db.query(
            sql,
            [
              shipmentData.shipmentContent,
              shipmentData.productOrderId,
              shipmentData.courierId,
              shipmentData.PickSiteId,
              shipmentData.deliverySiteId,
              shipmentData.additionalNotes,
              shipmentData.SchedulePickupDate,
              shipmentData.ScheduleDeliveryDate,
              shipmentData.shipperContactName,
              shipmentData.shipperContactPhone,
              shipmentData.shipperContactEmail,
              shipmentData.consigneeContactName,
              shipmentData.consigneeContactPhone,
              shipmentData.consigneeContactEmail,
              JSON.stringify(shipmentData.packageInfo),
            ],
            (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error(
                    "Error adding shipment to database: " + error.message
                  )
                );
              } else {
                resolve(result);
              }
            }
          );
        });
      }
      await TherapyService.addAttributeExtension(
        shipmentData?.attributeExtension,
        "Shipment",
        result.insertId
      );

      let getShipmentDetailsAfterSave = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM shipment WHERE productOrderId = ? ORDER BY 1 DESC;`;

        db.query(sql, [shipmentData.productOrderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding shipment to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      return { save: result, shipmentDetails: getShipmentDetailsAfterSave };
    } catch (error) {
      logger.error(
        `An error occurred while save book product shipment, error: ${error.message}`
      );
      throw error;
    }
  },

  bookSampleShipmentForBlueSquad: async function (bookSampleShipmentData) {
    let getShipmentDetailsForSampleOrProduct;
    if (bookSampleShipmentData.packageContent === "Sample") {
      getShipmentDetailsForSampleOrProduct =
        await getShipmentDetailsForBookSample(bookSampleShipmentData);
    }
    if (bookSampleShipmentData.packageContent === "Product")
      getShipmentDetailsForSampleOrProduct =
        await getShipmentDetailsForBookProduct(bookSampleShipmentData);
    if (
      getShipmentDetailsForSampleOrProduct &&
      getShipmentDetailsForSampleOrProduct.length
    ) {
      console.info(
        "<---Get Shipment Details--> " + getShipmentDetailsForSampleOrProduct[0]
      );
      const getCourierDetails = await CourierService.getCourierById(
        getShipmentDetailsForSampleOrProduct[0].courierId
      );
      if (logger.isDebugEnabled()) {
        logger.debug(
          "<--getCourierDetails---> " + JSON.stringify(getCourierDetails)
        );
      }
      if (getCourierDetails && getCourierDetails.length === 0) {
        throw "No courier details found for book the shipment";
      }

      therapyIntegrationDetails = await fetchTherapyIntegrationDetails(
        getCourierDetails[0].integrationId
      );
      if (logger.isDebugEnabled()) {
        logger.debug(
          "<---therapyIntegrationDetails---> " +
          JSON.stringify(therapyIntegrationDetails)
        );
      }
      if (therapyIntegrationDetails && therapyIntegrationDetails.length === 0) {
        throw "Therapy integration config is not found for book the shipment.";
      } else {
        const getBookShipmentPayload = await preparePlayloadForBook(
          therapyIntegrationDetails[0],
          getShipmentDetailsForSampleOrProduct[0]
        );
        const getUserId = therapyIntegrationDetails[0]?.client_id;
        const getPassword = therapyIntegrationDetails[0]?.client_secret;
        const getAuthBearerToken = await getBearerTokenOnUserIdAndPassword(
          therapyIntegrationDetails[0],
          getUserId,
          getPassword
        );
        const getResponseAferAPICalled =
          await getBlueSquadDetailAfterExternalAPI(
            therapyIntegrationDetails[0],
            getAuthBearerToken,
            getBookShipmentPayload
          );
        if (logger.isDebugEnabled()) {
          logger.debug(
            "<-getResponseAferAPICalled-> " +
            JSON.stringify(getResponseAferAPICalled.status)
          );
        }
        if (
          getResponseAferAPICalled.status === 201 ||
          getResponseAferAPICalled.status === 200
        ) {
          // This is Static We will Update from {getResponseAferAPICalled.data.details}
          if (logger.isDebugEnabled()) {
            logger.debug(
              "Get Detail After API Call: " +
              JSON.stringify(getResponseAferAPICalled.data.details)
            );
          }

          const getBookedDetails = getResponseAferAPICalled?.data?.details;

          await updateWayBillAndTrackingURLToShipment(
            bookSampleShipmentData.packageId,
            bookSampleShipmentData.packageContent,
            getBookedDetails
          );
          return getBookedDetails;
        } else {
          if (logger.isDebugEnabled()) {
            logger.debug("Get Come In Error");
          }
          return new Error(
            "Error while book the shipment details to bluesqaud"
          );
        }
      }
    } else {
      throw new Error("Error while retrieving shipment details from database");
    }
  },

  getbookshipmentinfo: async function (treatmentId) {
    try {
      const orderCheckSQL = `SELECT 
                              orderId,
                              coiNumber,
                              sampleCollectionSiteId, 
                              drugDeliverySiteId 
                            FROM \`order\` WHERE treatmentId = ?;`;

      const orderResult = await new Promise((resolve, reject) => {
        db.query(orderCheckSQL, [treatmentId], (error, results) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            return reject(
              new Error(
                "Error retrieving order details from database: " + error.message
              )
            );
          }

          if (!results || results.length === 0 || !results[0].orderId) {
            return reject(
              new Error("No order found for the given treatment ID.")
            );
          }
          resolve(results[0]);
        });
      });

      const { sampleCollectionSiteId, drugDeliverySiteId } = orderResult;

      const pickuplocationSQL = `SELECT * FROM sitelocation WHERE siteId = ?;`;

      let pickupResult;
      if (sampleCollectionSiteId) {
        pickupResult = await new Promise((resolve, reject) => {
          db.query(
            pickuplocationSQL,
            [sampleCollectionSiteId],
            (error, results) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                return reject(
                  new Error(
                    "Error retrieving pickup location from database: " +
                    error.message
                  )
                );
              }

              if (!results || results.length === 0) {
                return reject(
                  new Error(
                    "No pickup location found for the given origin site ID."
                  )
                );
              }
              resolve(results[0]);
            }
          );
        });
      } else {
        pickupResult = {};
      }

      const destinationSiteIdSQL = `SELECT * FROM sitelocation WHERE siteId = ?;`;
      const deliveryLocation = await new Promise((resolve, reject) => {
        db.query(
          destinationSiteIdSQL,
          [drugDeliverySiteId],
          (error, results) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              return reject(
                new Error(
                  "Error retrieving delivery location from database: " +
                  error.message
                )
              );
            }

            // Ensure the result is not empty
            if (!results || results.length === 0) {
              return reject(
                new Error(
                  "No delivery location found for the given destination site ID."
                )
              );
            }

            resolve(results[0]);
          }
        );
      });

      const finalResult = {
        ...orderResult,
        pickuplocation: pickupResult,
        deliverylocation: deliveryLocation,
      };

      return finalResult;
    } catch (error) {
      logger.error("Error in getbookshipmentinfo:", error.message);
      throw error;
    }
  },

  addCollectSample: async function (collectSampleData, id) {
    try {
      const collectionDetails = JSON.stringify(
        collectSampleData.collectionDetails
      );

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE sample SET collectionDetails=?, lastUpdateAt = NOW() WHERE 
                    sampleId = ?; `;

        db.execute(sql, [collectionDetails, id], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error("Error adding treatment to database: " + error.message)
            );
          } else {
            resolve(result);
          }
        });
      });
      await TherapyService.addAttributeExtension(
        collectSampleData?.attributeExtension,
        "Sample",
        id
      );

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while save collect sample, error: ${error.message}`
      );
      throw error;
    }
  },

  getcollectsample: async function (orderId) {
    try {
      const collectsampleResult = await new Promise((resolve, reject) => {
        const Getsql = ` SELECT collectionDetails FROM sample WHERE orderId  = ? ;`;
        db.query(Getsql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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
      return collectsampleResult[0].collectionDetails;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the collect sample, error: ${error.message}`
      );
      throw error;
    }
  },

  getCollectSampleBySampleId: async function (sampleId) {
    try {
      const collectsampleResult = await new Promise((resolve, reject) => {
        const Getsql = ` SELECT collectionDetails FROM sample WHERE sampleId  = ? ;`;
        db.query(Getsql, [sampleId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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
      return collectsampleResult[0].collectionDetails;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the collect sample by sample id ${sampleId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getbookshipmentdetails: async function (sampleId) {
    try {
      const Result = await new Promise((resolve, reject) => {
        const Getsql = `SELECT sh.*, c.courierId
      , o.orderId , o.coiNumber
      FROM shipment sh
      INNER JOIN sample s ON s.sampleId = sh.sampleId
      INNER JOIN \`order\` o ON o.orderId = s.orderId
      LEFT JOIN courier c ON c.id = sh.courierId
      WHERE sh.sampleId= ?`;
        db.query(Getsql, [sampleId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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
        `An error occurred while retrieving the sample details by sample id: ${sampleId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getbookshipmentProddetails: async function (productOrderId) {
    try {
      const Result = await new Promise((resolve, reject) => {
        const Getsql = `SELECT sh.*, c.courierId,c.integrationId
, o.orderId , o.coiNumber
FROM shipment sh
INNER JOIN drugproduct p ON p.productOrderId = sh.productOrderId
INNER JOIN \`order\` o ON o.orderId = p.orderId
LEFT JOIN courier c ON c.id = sh.courierId
WHERE sh.productOrderId = ?`;

        db.query(Getsql, [productOrderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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
        `An error occurred while retrieving the book shipment product details, error: ${error.message}`
      );
      throw error;
    }
  },

  getTreatmentOrderWorkStatusDetails: async function (treatmentId, orderId) {
    try {
      //Get Treatment Details
      const TreatmentResult = await new Promise((resolve, reject) => {
        const Treatmentsql = `
                SELECT t.*, th.name,th.therapyId, sl.siteName ,th.productName,o.name AS organizationName
                FROM treatment t
                LEFT JOIN therapy th ON th.therapyId = t.therapyId
                LEFT JOIN sitelocation sl ON sl.siteId = t.siteId
                LEFT JOIN organization o ON o.organizationId = t.organizationId
                WHERE t.treatmentId = ?;`;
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
      // End

      //Get Order Details
      const orderResult = await new Promise((resolve, reject) => {
        const ordersql = `
          SELECT 
            o.id, o.orderId, o.treatmentId, o.\`type\`, o.orderDate, o.orderStatus, o.coiNumber, o.targetCompletionDate, o.estimateProductArrivalDate, o.estimateInfusionDate, o.actualProductArrivalDate, o.actualInfusionDate, o.sampleCollectionSiteId, o.drugDeliverySiteId, o.workId, o.lastUpdateAt, 
            s.sampleId, dp.productOrderId, s.collectionSiteId, s.sampleType, s.sampleUsage, s.scheduleCollectionDate, s.actualCollectionDate, s.collectionDetails, 
            so.siteName AS originSiteName, sd.siteName AS destinationSiteName,dp.organizationId,dp.manufacturer,dp.batchId,dp.productName,dp.manufactureStartDate,dp.manufactureEndDate,dp.productReadyDate,dp.productExpiryDate
          , w.userId AS approver , w.createBy AS submitter , w.createAt AS submitteddate
          FROM \`order\` o
          LEFT JOIN sitelocation so ON so.siteId = o.sampleCollectionSiteId
          LEFT JOIN sitelocation sd ON sd.siteId = o.drugDeliverySiteId
          LEFT JOIN drugproduct dp ON dp.orderID = o.orderId
          LEFT JOIN sample s ON s.orderID = o.orderId
          LEFT JOIN worktask w ON w.workId = o.workId
          WHERE o.orderId = ?;
        `;

        db.query(ordersql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Order from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      //End
      //Get Sample Data On Order Id
      const collectSampleResult = await new Promise((resolve, reject) => {
        const Getsql = ` SELECT * FROM sample WHERE orderId  = ? ;`;
        db.query(Getsql, [orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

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
      //End

      const treatmentData =
        TreatmentResult && TreatmentResult.length ? TreatmentResult[0] : null;

      const patientId =
        treatmentData && treatmentData.patientId
          ? treatmentData.patientId
          : null;

      const orderData =
        orderResult && orderResult.length ? orderResult[0] : null;

      const sampleData =
        collectSampleResult && collectSampleResult.length
          ? collectSampleResult[0]
          : null;

      let Result = {
        treatmentData,
        orderData,
        sampleData,
      };

      if (patientId) {
        const patientResult = await new Promise((resolve, reject) => {
          const patientsql = ` SELECT * FROM patientInfo WHERE patientId = ? ;`;
          db.query(patientsql, [patientId], (error, result) => {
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

        const patientData =
          patientResult && patientResult.length ? patientResult[0] : null;

        Result = { ...Result, patientData };
      }

      return Result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the treatment details for the order's work status, error: ${error.message}`
      );
      throw error;
    }
  },

  getDrugProductList: async function (filter, getAll = false) {
    try {

          // For Data Segregation
      let dataSegregation = '';

      if (filter.loginUser.superuser || getAll) {
        dataSegregation = '';
      } else 
      if (filter.loginUser.securityLevel === "Therapy") {
        dataSegregation =  
         `INNER JOIN datavisibility d on t.therapyId = d.therapyId
          INNER JOIN therapyaccess ta ON ta.organizationId = d.organizationId
          INNER JOIN user u ON u.userId = ta.userId 
          WHERE ta.userId = '${filter.loginUser.userId}' AND ta.status = 'approved'`;
      } else if (filter.loginUser.securityLevel === "Treatment") {
        dataSegregation = 
          `INNER JOIN datavisibility d on t.therapyId = d.therapyId
           INNER JOIN therapyaccess ta ON ta.organizationId = d.organizationId
           INNER JOIN user u ON u.userId = ta.userId 
           WHERE ta.userId = '${filter.loginUser.userId}' AND ta.status = 'approved' AND u.ownerOrgId = t.organizationId `;
      } else if (filter.loginUser.securityLevel === "Product") {
        dataSegregation = 
        `INNER JOIN datavisibility d on t.therapyId = d.therapyId
         INNER JOIN therapyaccess ta ON ta.organizationId = d.organizationId
         INNER JOIN user u ON u.userId = ta.userId 
         WHERE ta.userId = '${filter.loginUser.userId}' AND ta.status = 'approved' AND u.ownerOrgId = dp.manufacturer `;
      }

      const drugProductResult = await new Promise((resolve, reject) => {
        const sql = `SELECT 
            o.orderDate,
            o.coiNumber,
            o.estimateProductArrivalDate,
            o.estimateInfusionDate,
            dp.productName,
            dp.productOrderId,
            dp.batchId,
            dp.manufactureStartDate,
            dp.manufactureEndDate,
            dp.productReadyDate,
            dp.productExpiryDate,
            dp.productName,
            dp.manufacturer,
            o.treatmentId,
            t.patientId,
            t.siteId,
            th.therapyId 
        FROM treatment t 
          INNER JOIN therapy th ON th.therapyId = t.therapyId
          INNER JOIN \`order\` o ON o.treatmentId = t.treatmentId 
          INNER JOIN drugproduct dp ON dp.orderId = o.orderId 
          ${dataSegregation};`;
      
      db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error fetching workId: " + error.message));
          } else {
            resolve(result);
          }
        });
      });
      return drugProductResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving the drug product list, error: ${error.message}`
      );
      throw error;
    }
  },

  updateByDrugProductId: async function (drugProductId, drugProduct) {
    try {
      const drugProductResult = await new Promise((resolve, reject) => {
        const sql = `UPDATE drugproduct SET manufactureStartDate = "${drugProduct.manufactureStartDate}",  manufactureEndDate = "${drugProduct.manufactureEndDate}", lastUpdateAt=NOW() WHERE productOrderId = ?;`;
        
        if (logger.isDebugEnabled()) {
          logger.debug("<--SQL--> " + sql);
        }

        db.query(sql, [drugProductId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error fetching workId: " + error.message));
          } else {
            resolve(result);
          }
        });
      });
      return drugProductResult;
    } catch (error) {
      logger.error(
        `An error occurred while update order for drug product id: ${drugProductId}, error: ${error.message}`
      );
      throw error;
    }
  },

  getDrugProductById: async function (productId) {
    try {
      const Result = await new Promise((resolve, reject) => {
        const productsql = `
        SELECT  o.orderdate,
          o.coinumber,
          o.estimateproductarrivaldate,
          o.estimateinfusiondate,
          dp.productname,
          dp.productorderid,
          dp.batchid,
          dp.manufacturestartdate,
          dp.manufactureenddate,
          dp.productreadydate,
          dp.productexpirydate,
          dp.productname,
          dp.manufacturer,
          o.treatmentid,
          t.patientid,
          t.siteid
        FROM  drugproduct dp
          LEFT JOIN \`order\` o
          ON o.orderid = dp.orderid
        LEFT JOIN treatment t
          ON o.treatmentid = t.treatmentid
        WHERE dp.productorderid = ?;`;
        db.query(productsql, [productId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving drog product from database: " + error.message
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
        `An error occurred while retrieving order for drug product id: ${drugProductId}, error: ${error.message}`
      );
      throw error;
    }
  },

  withdrawOrder: async function (data) {
    try {
      const stringifyStatus = JSON.stringify(data.status);

      const workIdResult = await new Promise((resolve, reject) => {
        const sql = `SELECT workId FROM \`order\` WHERE orderId = ?;`;

        db.query(sql, [data.orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error fetching workId: " + error.message));
          } else {
            if (result.length > 0 && result[0].workId) {
              resolve(result[0].workId);
            } else {
              reject(new Error("No valid workId found for the order"));
            }
          }
        });
      });

      if (workIdResult) {
        await new Promise((resolve, reject) => {
          const sql = `
            UPDATE treatment SET status = ?, lastUpdateAt=NOW() WHERE treatmentId = ?;
            UPDATE \`order\` SET orderstatus = 'draft', lastUpdateAt=NOW() WHERE orderId = ?;
            UPDATE notifications SET status = 1, lastUpdateAt=NOW() WHERE workId = ?;
            UPDATE worktask SET taskStatus = 'Cancel', lastUpdateAt=NOW() WHERE workId = ?;
          `;

          db.query(
            sql,
            [
              stringifyStatus,
              data.treatmentId,
              data.orderId,
              workIdResult,
              workIdResult,
            ],
            (error, result) => {
              if (error) { 
						    logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(new Error("Error updating order: " + error.message));
              } else {
                resolve(result);
              }
            }
          );
        });
      }

      return { message: "Order withdrawal successful" };
    } catch (error) {
      logger.error(
        `An error occurred while withdrow order, error: ${error.message}`
      );
      throw error;
    }
  },

  updateOrderStatus: async function (data) {
    try {
      const treatmentStatus = JSON.stringify(data.status.treatmentStatus);

      const updateResult = await new Promise((resolve, reject) => {
        const sqlTreatment = `UPDATE treatment SET status = ?, lastUpdateAt=NOW() WHERE treatmentId = ?;`
        const sqlOrder = `UPDATE \`order\` SET orderstatus = ?, lastUpdateAt=NOW() WHERE orderId = ?;`

        db.execute(sqlTreatment, [treatmentStatus, data.treatmentId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error updateing treatment: " + error.message));
          } else {
            resolve(result);
          }
        });

        db.execute(sqlOrder, [data.status.orderStatus, data.orderId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error updating order: " + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return { message: "Order status updated successful" };
    } catch (error) {
      logger.error(
        `An error occurred while update order staus, error: ${error.message}`
      );
      throw error;
    }
  },
};

async function getBearerTokenOnUserIdAndPassword(
  courierConfig,
  userId,
  password
) {
  try {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer `, // Add your authorization token if needed
    };
    const response = await axios.post(
      `${courierConfig.url}authenticate`,
      {
        userid: userId,
        password: password,
      },
      {
        headers,
      }
    );
    if (response.status === 200) {
      return response.data;
    } else {
      new Error("Authentication Failed From Bluesquad");
    }
    if (logger.isDebugEnabled()) {
      logger.debug("<--response--> " + JSON.stringify(response));
    }
  } catch (error) {
    logger.error(
      `An error occurred while get Bearer token on user id and password, error: ${error.message}`
    );
    throw error.message;
  }
}

async function getBlueSquadDetailAfterExternalAPI(
  courierConfig,
  getBearerToken,
  getPayload
) {
  try {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getBearerToken.access_token}`, // Add your authorization token if needed
    };
    if (logger.isDebugEnabled()) {
      logger.debug("<--getPayload--> " + JSON.stringify(getPayload));
    }
    const getResponseAfterAPICalls = await axios.post(
      `${courierConfig.url}book_order`,
      getPayload,
      {
        headers,
      }
    );
    if (logger.isDebugEnabled()) {
      logger.debug(
        "<--getResponseAfterAPICalls--> " +
        JSON.stringify(getResponseAfterAPICalls.status)
      );
    }
    return getResponseAfterAPICalls;
  } catch (error) {
    if (error.response) {
      let errorMessage = "";
      if (logger.isDebugEnabled()) {
        logger.debug(
          "<--Error Response--> " + JSON.stringify(error.response.data)
        );
      }
      // Mapped First Step Message From Server
      if (error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      }
      // Mapped Raw Message From Server
      if (
        error.response &&
        error.response.data &&
        error.response.data.errors &&
        error.response.data.errors.raw_response
      ) {
        errorMessage = JSON.stringify(error.response.data.errors.raw_response);
      } else {
        for (const key in error.response.data.errors) {
          if (error.response.data.errors.hasOwnProperty(key)) {
            if (
              error.response.data.errors[key] &&
              error.response.data.errors[key]?.[0]
            ) {
              errorMessage = error.response.data.errors[key]?.[0];
            } else if (
              error.response.data.errors[key].Errors &&
              error.response.data.errors[key].Errors.Error &&
              error.response.data.errors[key].Errors.Error[0]
            ) {
              errorMessage =
                error.response.data.errors[key].Errors.Error[0]
                  .ErrorDescription;
            } else if (
              error.response.data.errors[key].errors &&
              error.response.data.errors[key].errors.length &&
              error.response.data.errors[key].errors[0]
            ) {
              errorMessage = error.response.data.errors[key].errors[0].detail;
            } else {
              //ToDo Parse New Error
            }
            if (logger.isDebugEnabled()) {
              logger.debug(`Error for ${key}: ${errorMessage}`);
            }
          }
        }
      }
      throw errorMessage;
    } else {
      throw error.message;
    }
  }
}

async function updateWayBillAndTrackingURLToShipment(
  packageId,
  packageContent,
  squadDetails
) {
  if (logger.isDebugEnabled()) {
    logger.debug("squadDetails: " + JSON.stringify(squadDetails));
  }
  try {
    const getShipmentUpdateWayBillAndUrl = await new Promise(
      (resolve, reject) => {
        //SELECT * FROM shipment ship WHERE ship.sampleId = ? AND shipmentContent = ?
        let sql = ``;
        if (packageContent === "Sample") {
          sql = `UPDATE shipment SET waybill=?, trackingUrl=?,waybillUrl=?, lastUpdateAt=NOW() WHERE sampleId=? AND shipmentContent=?;`;
        } else if (packageContent === "Product") {
          sql = `UPDATE shipment SET waybill=?,trackingUrl=?,waybillUrl=?, lastUpdateAt=NOW() WHERE productOrderId=? AND shipmentContent=?;`;
        }
        db.query(
          sql,
          [
            squadDetails.waybill_number,
            squadDetails.shipment_url ? squadDetails.shipment_url : null,
            squadDetails.waybill_url,
            packageId,
            packageContent,
          ],
          (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(new Error("Error: " + error.message));
            } else {
              resolve(result);
            }
          }
        );
      }
    );
    return getShipmentUpdateWayBillAndUrl;
  } catch (error) {
    logger.error(
      `An error occurred while updatewWay bill and tracking URL to shipment, error: ${error.message}`
    );
    throw error;
  }
}

async function preparePlayloadForBook(courierConfig, bookSampleShipmentData) {
  if (logger.isDebugEnabled()) {
    logger.debug(
      "Get Data For Prepare Payload: " + JSON.stringify(bookSampleShipmentData)
    );
  }
  let getPackageInfo = bookSampleShipmentData?.packageInfo;
  if (getPackageInfo instanceof String) {
    getPackageInfo = JSON.parse(bookSampleShipmentData?.packageInfo); //Parsed Package Info
  }
  // const getPackageInfo = JSON.parse(bookSampleShipmentData?.packageInfo);
  const getDate = await formatDateInIso(
    bookSampleShipmentData.scheduleDeliveryDate
  );
  if (logger.isDebugEnabled()) {
    logger.debug("<---Get CourierConfig---> " + JSON.stringify(courierConfig));
    logger.debug("getDate---> " + getDate);
  }
  return {
    internal_shipment_id: bookSampleShipmentData.shipmentId,
    coi_number: bookSampleShipmentData.COINumber,
    // order_contact_name: "Order Contact Name",
    // order_contact_phone: "0000000000",
    shipper_name: bookSampleShipmentData?.shipperName,
    shipper_address_one: bookSampleShipmentData?.shipperStreet1,
    shipper_city: bookSampleShipmentData?.shipperCity,
    shipper_postal_code: bookSampleShipmentData?.shipperZip,
    shipper_country: bookSampleShipmentData?.shipperCountry,
    shipper_state: bookSampleShipmentData?.shipperState,
    shipper_contact_name: bookSampleShipmentData?.shipperContactName,
    shipper_contact_phone: bookSampleShipmentData?.shipperContactPhone,
    consignee_name: bookSampleShipmentData?.consigneeName,
    consignee_address_one: bookSampleShipmentData?.consigneeStreet1,
    consignee_city: bookSampleShipmentData?.consigneeCity,
    consignee_postal_code: bookSampleShipmentData?.consigneeZip,
    consignee_country: bookSampleShipmentData?.consigneeCountry,
    consignee_state: bookSampleShipmentData?.consigneeState,
    consignee_contact_name: bookSampleShipmentData?.consigneeContactName,
    consignee_contact_phone: bookSampleShipmentData?.consigneeContactPhone,
    pickup_datetime_iso: await formatDateInIso(
      bookSampleShipmentData.schedulePickupDate
    ),
    delivery_datetime_iso: await formatDateInIso(
      bookSampleShipmentData.scheduleDeliveryDate
    ),
    project_name: courierConfig.additionalParameters.project_name,
    billing_center: courierConfig.additionalParameters.billing_center,
    packages: [
      {
        package_weight: getPackageInfo?.weight,
        package_quantity: getPackageInfo?.quantity,
        package_item:
          bookSampleShipmentData && bookSampleShipmentData.sampleId
            ? "SAMPLE"
            : "PRODUCT",
        package_length: 0,
        package_width: 0,
        package_height: 0,
      },
    ],
    transaction_reference_number: bookSampleShipmentData?.orderId, // Order Id
    custom_1: "",
    ...courierConfig.additionalParameters, // Added Dynamic Additional Parameters
  };
}

async function getShipmentDetailsForBookProduct(bookSampleShipmentData) {
  try {
    if (logger.isDebugEnabled()) {
      logger.debug("Come To Product");
    }
    const getShipmentDetails = await new Promise((resolve, reject) => {
      const sql = `SELECT 
  ship.*,
	ship.shipmentId AS shipmentId, 
	ship.shipmentId AS shipperName,
	ship.packageInfo AS packageInfo,
	ship.scheduleDeliveryDate AS scheduleDeliveryDate,
    sl.street1 AS shipperStreet1,
	sl.street2 AS shipperStreet2,
	sl.city AS shipperCity,
	sl.state AS shipperState,
	sl.country AS shipperCountry,
	sl.zip AS shipperZip,
	sl.siteName AS shipperName,
	sc.siteName AS consigneeName,
	sc.street1 AS consigneeStreet1,
	sc.street2 AS consigneeStreet2,
	sc.city AS consigneeCity,
	sc.state AS consigneeState,
	sc.country AS consigneeCountry,
	sc.zip AS consigneeZip,
	d.orderId AS orderId,
	o.coiNumber AS COINumber
  FROM shipment ship 
	LEFT JOIN sitelocation sl ON sl.siteId = ship.originSiteId 
	LEFT JOIN sitelocation sc ON sc.siteId = ship.destinationSiteId 
  LEFT JOIN drugproduct d ON d.productOrderId = ship.productOrderId 
	LEFT JOIN \`order\` o ON o.orderId = d.orderId
  WHERE ship.productOrderId = ? AND shipmentContent = ?;`;
      db.query(
        sql,
        [
          bookSampleShipmentData.packageId,
          bookSampleShipmentData.packageContent,
        ],
        (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error: " + error.message));
          } else {
            resolve(result);
          }
        }
      );
    });
    return getShipmentDetails;
  } catch (error) {
    throw error;
  }
}

async function fetchTherapyIntegrationDetails(courierId) {
  try {
    const getTherapyIntegrationDetails = await new Promise(
      (resolve, reject) => {
        const sql = `SELECT * FROM integration i WHERE i.id = ? LIMIT 1;`;
        db.query(sql, [courierId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error: " + error.message));
          } else {
            resolve(result);
          }
        });
      }
    );
    if (logger.isDebugEnabled()) {
      logger.debug(
        "---getTherapyIntegrationDetails--> " +
        JSON.stringify(getTherapyIntegrationDetails)
      );
    }
    return getTherapyIntegrationDetails;
  } catch (error) {
    logger.error(
      `An error occurred while fetch therapy integration details, error: ${error.message}`
    );
    throw error;
  }
}

async function getShipmentDetailsForBookSample(bookSampleShipmentData) {
  try {
    const getShipmentDetails = await new Promise((resolve, reject) => {
      const sql = `SELECT
    ship.*, 
    ship.shipmentId AS shipmentId, 
	  ship.shipmentId AS shipperName,
	  ship.packageInfo AS packageInfo,
    sl.street1 AS shipperStreet1,
	  sl.street2 AS shipperStreet2,
	  sl.city AS shipperCity,
	  sl.state AS shipperState,
	  sl.country AS shipperCountry,
	  sl.zip AS shipperZip,
	  sl.siteName AS shipperName,
	  sc.siteName AS consigneeName,
	  sc.street1 AS consigneeStreet1,
	  sc.street2 AS consigneeStreet2,
	  sc.city AS consigneeCity,
	  sc.state AS consigneeState,
	  sc.country AS consigneeCountry,
	  sc.zip AS consigneeZip,
	  sam.orderId AS orderId,
	  o.coiNumber AS COINumber
  FROM shipment ship 
	LEFT JOIN sitelocation sl ON sl.siteId = ship.originSiteId 
	LEFT JOIN sitelocation sc ON sc.siteId = ship.destinationSiteId
  LEFT JOIN sample sam ON sam.sampleId = ship.sampleId
	LEFT JOIN \`order\` o ON o.orderId = sam.orderId 
   WHERE ship.sampleId = ? AND shipmentContent = ?;`;
      db.query(
        sql,
        [
          bookSampleShipmentData.packageId,
          bookSampleShipmentData.packageContent,
        ],
        (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error("Error: " + error.message));
          } else {
            resolve(result);
          }
        }
      );
    });
    return getShipmentDetails;
  } catch (error) {
    logger.error(
      `An error occurred while get shipment details for book sample, error: ${error.message}`
    );
    throw error;
  }
}

async function formatDateInIso(date) {
  return moment(`${date}`).utcOffset("+05:30").format(DATETIME_FORMAT);
}

async function getDateOnly(date) {
  const getDate = new Date(date);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so add 1
  const day = String(date.getDate()).padStart(2, "0");
  // Combine into YYYY-MM-DD format
  const formattedDate = `${year}-${month}-${day}`;
  return formattedDate;
}

async function getOrdersWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
}

async function getOrderCount() {
  count = await new Promise((resolve, reject) => {
    const sql = `SELECT count(*) as count FROM \`order\`;`;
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

module.exports = orderService;
