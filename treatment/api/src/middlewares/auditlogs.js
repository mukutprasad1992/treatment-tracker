const { Details } = require("@mui/icons-material");
const db = require("../config/database");
const jwt = require("jsonwebtoken");
const organizationService = require("../services/organization");
const TherapyService = require("../services/therapy");
const roleService = require("../services/roles");
const orderService = require("../services/order");
const UserService = require("../services/user");
const worktasksService = require("../services/worktasks");
const moment = require("moment");
const CourierService = require("../services/courier");
const labelService = require("../services/label");
const SiteService = require("../services/site");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

//helper functions for auditlogs
const validateRequest = (name, method, req) => {
  if (!["add", "edit", "delete"].includes(method)) {
    throw new Error("Invalid method specified");
  }

  if (
    !req.body ||
    typeof req.body !== "object" ||
    (Array.isArray(req.body) && !["Site", "Manufacturer"].includes(name))
  ) {
    throw new Error("Invalid request body");
  }

  const { authorization } = req.headers;
  const token = authorization && authorization.split(" ")[1];
  if (!token) {
    throw new Error("No authorization token found");
  }

  return jwt.verify(token, process.env.JWT_SECRET_KEY).user;
};

const createAuditTrailEntry = async (name, method, req, loginUser) => {
  try {
    const entityTypes = {
      parentComp: ["Treatment", "Therapy", "Role", "User", "Organization"],
      therapyComp: ["Courier", "Site", "Label", "Manufacturer", "Integration"],
      treatmentComp: [
        "Order",
        "OrderApproval",
        "SampleBookShipment",
        "ProductBookShipment",
        "Sample",
        "CollectSample",
        "ManufactureDrug",
        "WithdrawOrder",
      ],
      userComp: ["therapy_access_request"],
      commentComp: ["Comment"],
      organizationComp: ["OrgSite"],
    };

    let detail = req.body;
    let entityType = null;
    //Added For Treatment Cycle Change History
    let entitySubType = null;
    let subEntityId = null;
    let changeOnOps = null;
    // End
    let entityId = `${Object.values(req.body)[0]}`;
    let event = "";
    if (["Site", "Manufacturer"].includes(name)) {
      event = "Assigned";
    } else if (["OrderApproval"].includes(name)) {
      event = "Approval Request";
    } else if (method === "add") {
      event = "Created";
    } else {
      event = "Updated";
    }

    if (["add", "edit"].includes(method)) {
      entityType = determineEntityType(name, entityTypes, req);

      detail =
        method === "add"
          ? { New: { ...req.body } }
          : await createEditDetail(name, req, loginUser, detail, entityTypes);

      entityId = determineEntityId(
        name,
        req,
        detail,
        entityId,
        entityTypes,
        method
      );

      let getEntityAdditionalInfo = determineEntityAdditionalInfo(
        name,
        req,
        Object.values(req.body)[0],
        entityTypes
      );

      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (method === "delete" && req.params.id) {
      const originalData = await fetchOriginalData(
        name,
        req.params.id,
        loginUser,
        req.body
      );
      detail = {
        deleted: Array.isArray(originalData.data)
          ? originalData.data[0]
          : originalData.data,
      };
      if (entityTypes.therapyComp.includes(name)) {
        entityType = `Therapy : ${name}`;
        entityId = `${detail.deleted.therapyId} : ${req.params.id}`;
        if (name === "Integration") {
          entityType = `Therapy : Integration` + detail.deleted.type;
        }
      } else {
        entityType = `Therapy : ${name}`;
        entityId = req.params.id;
      }
      event = "Deleted";
    }

    return {
      changeAt: new Date(),
      changeBy: req.user ? req.user.userId : "NULL",
      detail: JSON.stringify(detail),
      summary: `${name} ${Object.values(req.body)[0]} ${event}`,
      event,
      bizEntityType: entityType,
      bizSubType: entitySubType,
      EntityId: entityId,
      bizSubEntityId: subEntityId,
      changeOn: changeOnOps,
      signature: "",
    };
  } catch (error) {
    logger.error(`Error while create audit entry: ${JSON.stringify(error)}`);
  }
};

const prepareChangeHistoryEntry = async (
  name,
  method,
  req,
  original,
  loginUser
) => {
  try {
    let detail = req.body;
    let entityId = req.body.treatmentId;
    let entityType = "Treatment";
    let entitySubType = null;
    let subEntityId = null;
    let changeOnOps = null;

    let event = ``;
    if (method === "add") {
      event = "Created";
    } else if (method === "edit") {
      event = "Updated";
    } else if (method === "delete") {
      event = "Deleted";
    } else {
      event = "No Method";
    }

    if (method === "add") {
      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );
      delete req.body.currentStatus; // Only check as currentStatus Please don't change

      detail = { New: { ...req.body } };
      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (name === "Treatment" && method === "add") {
      detail = { New: { ...req.body } };
      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );

      delete req.body.currentStatus; // Only check as currentStatus Please don't change
      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (
      name === "Order" &&
      method === "edit" &&
      (req.params.id || req.query.orderId || req.body.orderId)
    ) {
      req.body = {
        ...req.body,
        orderId: req.params.id || req.query.orderId || req.body.orderId,
      };

      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );

      delete req.body.treatmentId; // Only check as entity Id Please don't change
      delete req.body.currentStatus; // Only check as currentStatus Please don't change
      delete req.body.orderId; // Only check as orderId Please don't change
      detail = { original, updated: req.body };

      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (name === "Sample" && method === "edit") {
      detail = { original, updated: req.body };
      req.body = {
        ...req.body,
      };
      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );
      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (name === "Shipment" && method === "edit" && req.params.id) {
      detail = { original, updated: req.body };
      req.body = {
        ...req.body,
        sampleId: req.params.id,
      };
      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );
      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (name === "Product" && method === "edit" && req.params.id) {
      detail = { original, updated: req.body };
      let getEntityAdditionalInfo = await changeHistoryAdditionalInfo(
        name,
        req,
        entityId
      );
      entitySubType = getEntityAdditionalInfo.entitySubType;
      subEntityId = getEntityAdditionalInfo.subEntityId;
      changeOnOps = getEntityAdditionalInfo.changeOnOps;
    } else if (method === "delete" && req.params.id) {
      event = "Deleted";
    }

    return {
      changeAt: new Date(),
      changeBy: req.user ? req.user.userId : "NULL",
      detail: JSON.stringify(detail),
      summary: `${name} ${event}`,
      event,
      bizEntityType: entityType,
      bizSubType: entitySubType,
      EntityId: entityId,
      bizSubEntityId: subEntityId,
      changeOn: changeOnOps,
      signature: "",
    };
  } catch (error) {
    console.log("Error", error);
    logger.error(`Error while create audit entry: ${JSON.stringify(error)}`);
  }
};

const getOrderDetailOnInfusion = async (orderId) => {
  const getOrderDetailsSQL = `
        SELECT
            o.treatmentId,
            o.orderId,
            o.orderDate,
            o.estimateInfusionDate,
            o.actualInfusionDate,
            o.coiNumber,
            o.lastUpdateAt,
            t.status
        FROM
            \`order\` o
        LEFT JOIN treatment t ON o.treatmentId = t.treatmentId
        WHERE
            o.orderId = ?;
      `;
  const orderResult = await new Promise((resolve, reject) => {
    db.query(getOrderDetailsSQL, [orderId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return orderResult;
};

const getOrderDetailOnSubmit = async (orderId) => {
  const getOrderDetailsSQL = `
        SELECT
            o.orderId as 'orderId',
            o.treatmentId as 'treatmentId',
            o.type,
            o.orderDate, 
            o.orderStatus,
            o.sampleCollectionSiteId as 'collectionLocation',
            o.drugDeliverySiteId,
            o.coiNumber,
            o.estimateInfusionDate, 
            o.actualProductArrivalDate as 'estimatedDrugDeliveryDate',
            o.targetCompletionDate as 'targetInfusionDate',
            o.actualInfusionDate,
            o.estimateProductArrivalDate,
            dp.manufacturer,
            dp.productName,
            dp.organizationId,
            dp.batchId,
            s.productOrderId,
            s.sampleType,
            s.sampleUsage,
            s.collectionDetails,
            th.therapyId,
            th.name,
            t.status
        FROM
            \`order\` o
        LEFT JOIN treatment t ON o.treatmentId = t.treatmentId
        LEFT JOIN therapy th ON t.therapyId = th.therapyId
        LEFT JOIN patientInfo pinfo ON t.patientId = pinfo.patientId
        LEFT JOIN drugproduct dp ON dp.orderID = o.orderId
        LEFT JOIN sample s ON s.orderID = o.orderId
        WHERE
            o.orderId = ?;
      `;
  const orderResult = await new Promise((resolve, reject) => {
    db.query(getOrderDetailsSQL, [orderId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return orderResult;
};

const getOrderDetailOnReview = async (orderId) => {
  const getOrderDetailsSQL = `
        SELECT
            o.treatmentId,
            o.orderId,
            o.orderDate,
            o.estimateInfusionDate,
            o.estimateProductArrivalDate,
            o.actualProductArrivalDate,
            o.coiNumber,
            o.lastUpdateAt,
            o.orderStatus,
            o.targetCompletionDate,
            t.treatmentId,
            t.enrollmentDate,
            t.patientId,
            pinfo.firstname,
            pinfo.lastname,
            pinfo.birthday,
            pinfo.medicalId,
            t.subjectId,
            dp.manufacturer,
            s.sampleType, 
            s.collectionSiteId,
            s.scheduleCollectionDate,
            th.name,
            th.productName,
            sl.siteName as 'collectionSiteName',
            t.status
        FROM
            \`order\` o
        LEFT JOIN treatment t ON o.treatmentId = t.treatmentId
        LEFT JOIN therapy th ON t.therapyId = th.therapyId
        LEFT JOIN patientInfo pinfo ON t.patientId = pinfo.patientId
        LEFT JOIN drugproduct dp ON dp.orderID = o.orderId
        LEFT JOIN sample s ON s.orderID = o.orderId
        LEFT JOIN sitelocation sl ON sl.siteId = s.collectionSiteId
        WHERE
            o.orderId = ?;
      `;
  const orderResult = await new Promise((resolve, reject) => {
    db.query(getOrderDetailsSQL, [orderId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return orderResult;
};

const getCollectSampleDetails = async (sampleId) => {
  const getSampleDetailsSQL = `SELECT o.orderId, o.coiNumber, o.treatmentId, collectionDetails, t.status FROM sample s 
  LEFT JOIN \`order\` o ON o.orderId = s.orderId
  LEFT JOIN treatment t ON t.treatmentId = o.treatmentId
  WHERE s.sampleId = ?;`;
  const sampleCollectResult = await new Promise((resolve, reject) => {
    db.query(getSampleDetailsSQL, [sampleId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving sample details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0) {
        return reject(new Error("No sample found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return sampleCollectResult;
};

const getProductSampleShipmentDetails = async (productOrderId) => {
  const getShipmentSQL = `
        SELECT
	        sh.actualPickupDateTime,
	        sh.actualDeliveryDateTime,
	        sh.schedulePickupDate,
	        sh.scheduleDeliveryDate,
	        sh.sampleId,
	        s.orderId,
          s.sampleId,
	        o.coiNumber,
	        t.status 
        FROM
	        shipment sh
            LEFT JOIN sample s ON s.sampleId = sh.sampleId
            LEFT JOIN \`order\` o ON o.orderId = s.orderId
            LEFT JOIN treatment t ON t.treatmentId = o.treatmentId 
          WHERE
	      s.productOrderId = ?;
      `;
  const shipmentResult = await new Promise((resolve, reject) => {
    db.query(getShipmentSQL, [productOrderId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return shipmentResult;
};

const getSampleShipmentDetails = async (sampleId) => {
  const getShipmentSQL = `
        SELECT
	        sh.actualPickupDateTime,
	        sh.actualDeliveryDateTime,
	        sh.schedulePickupDate,
	        sh.scheduleDeliveryDate,
	        sh.sampleId,
	        s.orderId,
          s.sampleId,
	        o.coiNumber,
	        t.status 
        FROM
	        shipment sh
            LEFT JOIN sample s ON s.sampleId = sh.sampleId
            LEFT JOIN \`order\` o ON o.orderId = s.orderId
            LEFT JOIN treatment t ON t.treatmentId = o.treatmentId 
          WHERE
	      s.sampleId = ?;
      `;
  const shipmentResult = await new Promise((resolve, reject) => {
    db.query(getShipmentSQL, [sampleId], (error, results) => {
      if (error) {
        logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given treatment ID."));
      }
      resolve(results);
    });
  });
  return shipmentResult;
};

const getAttributeExtensionOfShipment = async (shipmentId) => {
  const getShipmentAttributeExtensionSQL = `
        SELECT
	        ae.attributeDefId,
	        ae.value,
	        ae.entityType,
	        ae.entityId,
	        e.defaultValue,
	        e.entityType,
	        e.name
        FROM
	        attributeExtension ae
            LEFT JOIN entityattributeextensiondefinition e ON e.attributeDefId = ae.attributeDefId
        WHERE
	        ae.entityId = ?;`;
  const shipmentAttributeExtensionResult = await new Promise(
    (resolve, reject) => {
      db.query(
        getShipmentAttributeExtensionSQL,
        [shipmentId],
        (error, results) => {
          if (error) {
            logger.error(error, {
              sourceFile: __filename,
              line: getCurrentLine().line,
            });
            return reject(
              new Error(
                "Error retrieving order details from database: " + error.message
              )
            );
          }
          if (!results || results.length === 0) {
            return reject(
              new Error(
                "No attribute extension found for the given shipment ID."
              )
            );
          }
          resolve(results);
        }
      );
    }
  );
  const mappedAttrObject = {};
  shipmentAttributeExtensionResult.forEach((attr) => {
    // Use value if it exists, otherwise use defaultValue or null
    mappedAttrObject[attr.name] =
      attr.value || (attr.defaultValue !== null ? attr.defaultValue : null);
  });
  return mappedAttrObject;
};

const getManufactureDrugDetails = async (orderId) => {
  const getManufactureSQL = `
        SELECT
	        d.manufactureStartDate,
	        d.manufactureEndDate,
	        d.productReadyDate,
	        d.productExpiryDate,
	        d.productName, 
	        d.batchId as 'productBatchId',
	        o.orderId,
	        o.coiNumber,
	        t.status
        FROM
	        drugproduct d
            LEFT JOIN \`order\` o ON
	          o.orderId = d.orderId
            LEFT JOIN treatment t ON
	          t.treatmentId = o.treatmentId
        WHERE
	          d.orderId = ?;`;
  const manufactureResult = await new Promise((resolve, reject) => {
    db.query(getManufactureSQL, [orderId], (error, results) => {
      if (error) {
        logger.error(error, {
          sourceFile: __filename,
          line: getCurrentLine().line,
        });
        return reject(
          new Error(
            "Error retrieving order details from database: " + error.message
          )
        );
      }

      if (!results || results.length === 0 || !results[0].orderId) {
        return reject(new Error("No order found for the given Order ID."));
      }
      resolve(results);
    });
  });
  return manufactureResult;
};

const determineEntityType = (name, entityTypes, req) => {
  if (entityTypes.parentComp.includes(name)) {
    return name;
  }
  if (entityTypes.therapyComp.includes(name)) {
    if (name === "Integration") {
      return `Therapy : integration${req.body.type}`;
    }
    return `Therapy : ${name}`;
  }
  if (entityTypes.treatmentComp.includes(name)) {
    return `Treatment`; // New Implementation
    // if (name === "BookShipment") {
    //   return `Treatment : ${req.body.bizEntityText}`;
    // }
    // return `Treatment : ${name}`; Old Implementation
  }
  if (entityTypes.commentComp.includes(name)) {
    return `Treatment`;
    // return `Comment : ${name}`; // Old Implementation
  }
  if (entityTypes.organizationComp.includes(name)) {
    return `Organization : ${name}`;
  }
  if (entityTypes.userComp.includes(name)) {
    return `User : ${name}`;
  }
  return null;
};

const determineEntityId = (
  name,
  req,
  detail,
  entityId,
  entityTypes,
  method
) => {
  if (entityTypes.therapyComp.includes(name)) {
    if (name === "Label") {
      return `${req.body.therapyId} : ${req.body.entity}`;
    }
    // return req.params.id ? `${req.params.id} : ${entityId}` : `${req.body.therapyId} : ${entityId}`;
    if (name === "Integration") {
      return `${req.body.therapyId} : ${req.body.id}`;
    }
    return req.body.therapyId
      ? `${req.body.therapyId} : ${entityId}`
      : `${req.params.id} : ${entityId}`;
  }

  if (entityTypes.treatmentComp.includes(name)) {
    // if (name === "SampleBookShipment") {
    //   return `${req.body.treatmentId} : ${
    //     req.body.shipmentId || req.body.sampleId
    //   }`;
    // }
    // if (name === "ProductBookShipment") {
    //   return `${req.body.treatmentId} : ${
    //     req.body.shipmentId || req.body.productOrderId
    //   }`;
    // }

    // let id = req.params.id || entityId;
    // if (name === "OrderApproval") {
    //   id = req.query.orderId;
    // } // Old Implementation
    return `${req.body.treatmentId}`;
  }

  if (entityTypes.commentComp.includes(name)) {
    // let id = req.params.id || entityId;
    // if (name === "Comment") {
    //   id = req.body.orderId;
    // }
    // return `${req.body.treatmentId} : ${id}`; //Old Implementation
    return `${req.body.treatmentId}`;
  }

  if (entityTypes.organizationComp.includes(name)) {
    return `${req.body.ownerOrgId} : ${req.params.id || entityId}`;
  }

  return entityId;
};

const changeHistoryAdditionalInfo = (name, req, entityId) => {
  try {
    let entitySubType = null;
    let subEntityId = null;
    let changeOnOps = null;
    if (name === "Treatment" && req.body.treatmentId) {
      let getStatus = req.body && req.body.currentStatus;
      return {
        entitySubType: name,
        subEntityId: req.body.treatmentId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }

    if (name === "Order") {
      let getStatus = req.body && req.body.currentStatus;

      return {
        entitySubType: name,
        subEntityId: req.body.orderId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }

    if (name === "Shipment") {
      let getStatus = req.body && req.body.currentStatus;
      return {
        entitySubType: name,
        subEntityId: req.body.shipmentId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }

    if (name === "Sample") {
      let getStatus = req.body && req.body.currentStatus;
      return {
        entitySubType: name,
        subEntityId: req.body.sampleId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }

    if (name === "Product") {
      let getStatus = req.body && req.body.currentStatus;
      return {
        entitySubType: name,
        subEntityId: req.body.productId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }
    return {
      entitySubType,
      subEntityId,
      changeOnOps,
    };
  } catch (error) {
    logger.error(`Error while map the details info: ${JSON.stringify(error)}`);
  }
};

const determineEntityAdditionalInfo = (name, req, entityId, entityTypes) => {
  try {
    let entitySubType = null;
    let subEntityId = null;
    let changeOnOps = null;
    if (entityTypes.treatmentComp.includes(name)) {
      let id = req.params.id;
      if (name === "SampleBookShipment") {
        id = req.body.shipmentId || req.body.sampleId;
      }
      if (name === "ProductBookShipment") {
        id = req.body.shipmentId || req.body.productOrderId;
      }
      if (name === "OrderApproval" || name === "Order") {
        id = req.query.orderId || req.body.orderId; //Check in query or find in body
      }
      if (name === "Sample") {
        id = req.params.id; //Check in query or find in body
      }
      if (name === "CollectSample") {
        name = "Sample";
        id = req.params.id; //Check in query or find in body
      }
      let getStatus = req.body && req.body.status;

      return {
        entitySubType: name,
        subEntityId: id || entityId,
        changeOnOps: getStatus && getStatus.step ? getStatus.step : null,
      };
    }
    if (entityTypes.commentComp.includes(name)) {
      let id = req.params.id || entityId;
      if (name === "Comment") {
        id = req.body.orderId;
      }
      let getStatus =
        req.body && req.body.orderStatus
          ? req.body && req.body.orderStatus
          : null;

      return {
        entitySubType: name,
        subEntityId: id || entityId,
        changeOnOps: getStatus,
      };
    }

    return {
      entitySubType,
      subEntityId,
      changeOnOps,
    };
  } catch (error) {
    logger.error(`Error while map the details info: ${JSON.stringify(error)}`);
  }
};

const createEditDetail = async (name, req, loginUser, detail, entityTypes) => {
  const originalData = await fetchOriginalData(
    name,
    req.params.id,
    loginUser,
    req.body
  );
  const data = Array.isArray(originalData.data)
    ? originalData.data[0]
    : originalData.data;
  const updatedData = { ...req.body };
  let updatedOriginalData = {};
  if (updatedData && typeof data == "object") {
    Object.keys(updatedData).forEach((key) => {
      if (data.hasOwnProperty(key)) {
        updatedOriginalData[key] = data[key];
        if (key == "permissions") {
          const updatedPermissions = updatedData.permissions;

          updatedOriginalData.permissions =
            updatedOriginalData.permissions.filter((originalPerm) => {
              return updatedPermissions.some(
                (updatedPerm) =>
                  updatedPerm.resourceId === originalPerm.resourceId &&
                  updatedPerm.action != originalPerm.action
              );
            });

          updatedData.permissions = updatedPermissions.filter((updatedPerm) => {
            return updatedOriginalData.permissions.some(
              (originalPerm) =>
                originalPerm.resourceId === updatedPerm.resourceId
            );
          });
        }
      }
    });
  }
  return {
    original: updatedOriginalData,
    updated: updatedData,
  };
};

//--------------------

const auditlogs = async (name, method, req) => {
  try {
    const loginUser = validateRequest(name, method, req);
    const auditTrailEntry = await createAuditTrailEntry(
      name,
      method,
      req,
      loginUser
    );
    if (method !== "edit" && method !== "delete") {
      await insertAuditTrail(auditTrailEntry);
    } else {
      return auditTrailEntry;
    }
  } catch (error) {
    throw error;
  }
};

const changeHistoryLogs = async (name, method, req, originalDetails) => {
  try {
    const loginUser = validateRequest(name, method, req);
    const getChangeHistoryEntry = await prepareChangeHistoryEntry(
      name,
      method,
      req,
      originalDetails,
      loginUser
    );

    await insertAuditTrail(getChangeHistoryEntry);
  } catch (error) {
    console.log("Error", error);
    logger.error("Change history issue while entry", JSON.stringify(error));
    throw error;
  }
};

const insertAuditTrail = async (auditTrailEntry) => {
  const query = `
        INSERT INTO audittrail (changeAt, changeBy, summary, detail, event, bizEntityType, bizSubType, bizEntityId, bizSubEntityId, changeOn, signature)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
 `;
  const values = [
    auditTrailEntry.changeAt,
    auditTrailEntry.changeBy,
    auditTrailEntry.summary,
    auditTrailEntry.detail,
    auditTrailEntry.event,
    auditTrailEntry.bizEntityType,
    auditTrailEntry.bizSubType,
    auditTrailEntry.EntityId,
    auditTrailEntry.bizSubEntityId,
    auditTrailEntry.changeOn,
    auditTrailEntry.signature,
  ];

  try {
    db.query(query, values, (err, results) => {
      if (err) {
        logger.error("Error executing query:" + error, {
          sourceFile: __filename,
          line: getCurrentLine().line,
        });
        return;
      }
    });
  } catch (error) {
    logger.error("Failed to insert audit trail:" + error, {
      sourceFile: __filename,
      line: getCurrentLine().line,
    });

    throw error;
  }
};

const fetchOriginalData = async (name, id, loginUser, reqBody) => {
  try {
    let result;
    if (name === "Organization") {
      result = await organizationService.getOrganization(id, loginUser);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Organization",
      };
    } else if (name === "Therapy") {
      result = await TherapyService.getTherapy(id, loginUser, true);
      const resultObj = result[0];
      resultObj.startDate = moment(new Date(resultObj.startDate)).format(
        DATE_FORMAT
      );
      resultObj.endDate = moment(new Date(resultObj.endDate)).format(
        DATE_FORMAT
      );
      result = {
        data: typeof result == "object" ? result : resultObj,
        bizEntityType: "Therapy",
      };
    } else if (name === "Role") {
      result = await roleService.GetRoleByRoleId(id);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Role",
      };
    } else if (name === "User") {
      result = await UserService.getuser(id, loginUser);
      result = typeof result === "object" ? result : result[0];

      if (result && result.roles) {
        result.roles = result.roles.map((role) => role.roleId);
      }

      if (result && result.passwordNextChange) {
        const date = new Date(result.passwordNextChange);
        result.passwordNextChange = moment(date).format(DATE_FORMAT);
      }

      result = { data: result, bizEntityType: "User" };
    } else if (name === "Order") {
      result = await orderService.getOrderByOrderId(id);
      const resultObj = result[0];
      const mappings = {
        collectionSiteId: "collectionLocation",
        destinationSiteId: "deliveryLocation",
        productName: "drugProduct",
        batchId: "productBatchId",
        actualProductArrivalDate: "estimatedDrugDeliveryDate",
        targetCompletionDate: "targetInfusionDate",
      };
      for (const [oldName, newName] of Object.entries(mappings)) {
        if (resultObj && resultObj.hasOwnProperty(oldName)) {
          resultObj[newName] = resultObj[oldName];
          delete resultObj[oldName];
        }
      }

      if (resultObj) {
        resultObj.estimatedDrugDeliveryDate = moment(
          new Date(resultObj.estimatedDrugDeliveryDate)
        ).format(DATE_FORMAT);
        resultObj.orderDate = moment(new Date(resultObj.orderDate)).format(
          DATE_FORMAT
        );
        resultObj.scheduleCollectionDate = moment(
          new Date(resultObj.scheduleCollectionDate)
        ).format(DATE_FORMAT);
        resultObj.targetInfusionDate = moment(
          new Date(resultObj.targetInfusionDate)
        ).format(DATE_FORMAT);
        resultObj.estimateInfusionDate = moment(
          new Date(resultObj.estimateInfusionDate)
        ).format(DATE_FORMAT);
        resultObj.productName = reqBody.productName;
        result = {
          data: typeof result == "object" ? result : resultObj,
          bizEntityType: "Order",
        };
      }
    } else if (name === "Courier") {
      result = await CourierService.getCourierById(id);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "courier",
      };
    } else if (name === "Label") {
      result = await labelService.getLabelById(id);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Label",
      };
    } else if (name === "Site") {
      result = await SiteService.getSiteByTherapyId(id);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Site",
      };
    } else if (name === "OrgSite") {
      result = await SiteService.getSitesBySiteId(id);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Site",
      };
    } else if (
      name === "SampleBookShipment" ||
      name === "ProductBookShipment"
    ) {
      if (reqBody.bizEntityText === "ShipDrug") {
        result = await orderService.shipmentByOrderId(id);
      } else {
        result = await orderService.getShipment(reqBody.shipmentId);
      }
      const resultObj =
        Array.isArray(result) && result.length > 0 ? result[0] : result;
      const mappings = {
        schedulePickupDate: "SchedulePickupDate",
        scheduleDeliveryDate: "ScheduleDeliveryDate",
        shipmentContent: "Content",
        additionalNotes: "shippinginstructions",
        waybill: "Waybill",
        trackingUrl: "TrackingURL",
        originSiteId: "PickSiteId",
        destinationSiteId: "deliverySiteId",
      };
      for (const [oldName, newName] of Object.entries(mappings)) {
        if (resultObj && resultObj.hasOwnProperty(oldName)) {
          resultObj[newName] = resultObj[oldName];
          delete resultObj[oldName];
        }
      }
      resultObj.SchedulePickupDate = moment(
        new Date(resultObj.SchedulePickupDate)
      ).format(DATE_FORMAT);
      resultObj.ScheduleDeliveryDate = moment(
        new Date(resultObj.ScheduleDeliveryDate)
      ).format(DATE_FORMAT);
      resultObj.actualPickupDateTime = moment(
        new Date(resultObj.actualPickupDateTime)
      ).format(DATE_FORMAT);
      resultObj.actualDeliveryDateTime = moment(
        new Date(resultObj.actualDeliveryDateTime)
      ).format(DATE_FORMAT);
      // resultObj.estimatePickupDateTime = moment(
      //   new Date(resultObj.estimatePickupDateTime)
      // ).format(DATE_FORMAT);
      // resultObj.estimateDeliveryDateTime = moment(
      //   new Date(resultObj.estimateDeliveryDateTime)
      // ).format(DATE_FORMAT);

      result = { data: resultObj, bizEntityType: reqBody.bizEntityText };
    } else if (name === "CollectSample") {
      result = await orderService.getcollectsample(reqBody.orderId);
      const resultObj = {
        orderId: reqBody.orderId,
        collectionDetails: result,
      };
      result = { data: resultObj, bizEntityType: "Treatment:CollectSample" };
    } else if (name === "Sample") {
      result = await orderService.getbookshipmentdetails(id);
      const resultObj =
        Array.isArray(result) && result.length > 0 ? result[0] : result;
      // resultObj.estimatePickupDateTime = moment(
      //   new Date(resultObj.estimatePickupDateTime)
      // ).format(DATE_FORMAT);
      // resultObj.estimateDeliveryDateTime = moment(
      //   new Date(resultObj.estimateDeliveryDateTime)
      // ).format(DATE_FORMAT);
      resultObj.actualPickupDateTime = moment(
        new Date(resultObj.actualPickupDateTime)
      ).format(DATE_FORMAT);
      resultObj.actualDeliveryDateTime = moment(
        new Date(resultObj.actualDeliveryDateTime)
      ).format(DATE_FORMAT);
      result = { data: resultObj, bizEntityType: "Treatment:ShipSample" };
    } else if (name === "ManufactureDrug") {
      result = await orderService.getDrugProductDetailsByOrderId(id);
      const resultObj = result[0];
      resultObj.manufactureStartDate = moment(
        new Date(resultObj.manufactureStartDate)
      ).format(DATE_FORMAT);
      resultObj.productReadyDate = moment(
        new Date(resultObj.productReadyDate)
      ).format(DATE_FORMAT);
      resultObj.productExpiryDate = moment(
        new Date(resultObj.productExpiryDate)
      ).format(DATE_FORMAT);
      resultObj.manufactureEndDate = moment(
        new Date(resultObj.manufactureEndDate)
      ).format(DATE_FORMAT);
      result = {
        data: typeof result == "object" ? result : result[0],
        bizEntityType: "Treatment:manufactureDrug",
      };
    } else if (name === "Integration") {
      result = await TherapyService.getIntegrationDetails(id);
      result = {
        data: Array.isArray(result) && result.length > 0 ? result[0] : result,
        bizEntityType: "Treatment:" + reqBody.type,
      };
    } else if (name === "WithdrawOrder") {
      result = await orderService.getOrderByOrderId(id);
      result = {
        data: Array.isArray(result) && result.length > 0 ? result[0] : result,
        bizEntityType: "Treatment:" + reqBody.type,
      };
    }
    return result;
  } catch (error) {
    logger.error("Failed to fetch original data:" + error, {
      sourceFile: __filename,
      line: getCurrentLine().line,
    });
    throw error;
  }
};

module.exports = {
  auditlogs,
  insertAuditTrail,
  changeHistoryLogs,
  getOrderDetailOnReview,
  getCollectSampleDetails,
  getSampleShipmentDetails,
  getManufactureDrugDetails,
  getProductSampleShipmentDetails,
  getOrderDetailOnInfusion,
  getOrderDetailOnSubmit,
  getAttributeExtensionOfShipment,
};
