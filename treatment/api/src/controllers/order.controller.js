const auditTrail = require("../middlewares/auditlogs");
const orderService = require("../services/order");
const moment = require("moment");
const TreatmentService = require("../services/treatment");
const jwt = require("jsonwebtoken");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;
const TherapyService = require("../services/therapy");

const orderlist = async (req, res, next) => {
  try {
    const { page, pagesize, totalcount } = req.query;

    const filter = {
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
    };

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }
    const orderlist = await orderService.getAllOrders(filter);
    logger.info(`Order list has been fetched successfully.)}.`);
    res.json({ orderlist });
  } catch (error) {
    logger.error(
      `Error while fetching order access requests list: ${error.message}`
    );
    res.status(500).json({ error: error.message });
    // next(error);
  }
};

const add = async (req, res, next) => {
  try {
    const orderData = req.body;
    const order = await orderService.add(orderData);

    await TreatmentService.updateTreatmentStatus(
      orderData.treatmentId,
      orderData.status
    );

    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      currentStatus,
      orderId: order.orderResult[0].orderId,
    }; // Append Order Id After Data Store In Order Table

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;

    await auditTrail.changeHistoryLogs("Order", "add", req, null); // Seperate Method For Change History Logs

    //await auditTrail.auditlogs("Order", "add", req);
    logger.info(`The order has been saved successfully..! ${order})}.`);
    res.json({ message: "The order has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(`An error occurred while saving the Order: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const coiReport = async (req, res, next) => {
  try {
    const reqCoiBody = req.body;
    const coiData = await orderService.coiReport(reqCoiBody);
    const treatmentId = coiData[0].treatmentId;
    const therapyId = coiData[0].therapyId;
    const treatmentRefId = await TreatmentService.getReferenceId(treatmentId);

    // Fetch entity type data
    const entityTypeProduct = await TherapyService.getAttributeExtension(
      therapyId,
      "Product",
      treatmentRefId[0]?.productOrderId
    );
    const entityTypeSample = await TherapyService.getAttributeExtension(
      therapyId,
      "Sample",
      treatmentRefId[0]?.sampleId
    );

    // Function to merge entity data into coiData
    function mergeEntitiesToCoiData(coiData, entities) {
      let mergedData = {};

      entities.forEach((entity) => {
        mergedData[entity.defaultLabel] = entity.defaultValue;
      });

      coiData.forEach((item) => {
        Object.assign(item, mergedData);
      });
    }

    mergeEntitiesToCoiData(coiData, [
      ...entityTypeSample,
      ...entityTypeProduct,
    ]);

    await auditTrail.auditlogs("Order", "add", req);
    logger.info(`The COI Report has been fetched successfully..!)}.`);
    res.json({
      message: "The COI Report has been fetched successfully..!",
      coiData,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(
      `An error occurred while fetching the coiReport: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getCoiListOfTreatment = async (req, res, next) => {
  try {
    const reqQuery = { ...req.params, ...req.query };
    const coiDataList = await orderService.getCoiListOfTreatment(reqQuery);
    await auditTrail.auditlogs("Order", "add", req);
    logger.info(`The COI Report has been fetched successfully..!)}.`);
    res.json({
      message: "The COI Report has been fetched successfully..!",
      coiDataList,
    });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the coiReport: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};
const edit = async (req, res, next) => {
  try {
    const id = req.params.id;
    const orderData = req.body;
    //const auditTrailEntry = await auditTrail.auditlogs("Order", "edit", req);
    let getOriginalOrderDetails = await auditTrail.getOrderDetailOnSubmit(
      req.params.orderId || req.body.orderId
    );

    const entityTypeOrder = await TherapyService.getAttributeExtension(
      getOriginalOrderDetails[0].therapyId,
      "Order",
      req.params.id
    );

    let originalDetails = getOriginalOrderDetails.length
      ? getOriginalOrderDetails[0]
      : null;

    // Prepare original details from attribute extension
    let originalAttributeKeyValuePairFor = {};

    const getOriginalAttributeExtention = entityTypeOrder;
    getOriginalAttributeExtention.forEach((attribute) => {
      originalAttributeKeyValuePairFor[attribute.name] = attribute.value;
    });

    originalDetails = {
      ...originalDetails,
      ...originalAttributeKeyValuePairFor,
    };
    //End

    const order = await orderService.edit(id, orderData);
    // auditTrail.insertAuditTrail(auditTrailEntry);

    req.body = { ...req.body, orderId: req.params.id }; // Append Order Id After Data Store In Order Table

    let estimateInfusionDateInISO = req.body.estimateInfusionDate
      ? moment(req.body.estimateInfusionDate).toISOString()
      : null;

    let targetInfusionDateInISO = req.body.targetInfusionDate
      ? moment(req.body.targetInfusionDate).toISOString()
      : null;

    let estimatedDrugDeliveryDateInISO = req.body.estimatedDrugDeliveryDate
      ? moment(req.body.estimatedDrugDeliveryDate).toISOString()
      : null;

    let orderDateInISO = req.body.orderDate
      ? moment(req.body.orderDate).toISOString()
      : null;

    req.body = {
      ...req.body,
      estimateInfusionDate: estimateInfusionDateInISO,
      targetInfusionDate: targetInfusionDateInISO,
      estimatedDrugDeliveryDate: estimatedDrugDeliveryDateInISO,
      orderDate: orderDateInISO,
    };

    //Get the updated data

    // console.log("Get Req Body", req.body);

    // console.log("Get Original Data", originalDetails);

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension
      ? req.body.attributeExtension
      : [];
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    let tempOriginalDetails = {};
    let tempRequestBody = {};
    let currentStatus = req.body.status;

    for (let key in req.body) {
      if (req.body.hasOwnProperty(key)) {
        // Use JSON.stringify for deep comparison of objects
        if (
          (req.body[key] || originalDetails[key]) &&
          JSON.stringify(req.body[key]) !== JSON.stringify(originalDetails[key])
        ) {
          tempOriginalDetails[key] = originalDetails[key]
            ? originalDetails[key]
            : null;
          tempRequestBody[key] = req.body[key] ? req.body[key] : null;
        }
      }
    }
    if (
      Object.keys(tempRequestBody).length &&
      Object.keys(tempOriginalDetails).length
    ) {
      originalDetails = { ...tempOriginalDetails };

      req.body = {
        treatmentId: req.body.treatmentId,
        currentStatus,
        ...tempRequestBody,
      };
      await auditTrail.changeHistoryLogs("Order", "edit", req, originalDetails); // Seperate Method For Change History Logs
    }
    logger.info(`The order has been saved successfully..! : ${order})}.`);
    res.json({ message: "The order has been saved successfully..!", order });
  } catch (error) {
    console.log("Error", error);
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(`An error occurred while saving the Order: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const updateInfuisondate = async (req, res, next) => {
  try {
    const id = req.params.id;
    const orderData = req.body;

    let getOriginalOrderDetails = await auditTrail.getOrderDetailOnInfusion(id);

    const order = await orderService.updateInfuisondate(id, orderData);

    await TreatmentService.updateTreatmentStatus(
      orderData.treatmentId,
      orderData.status
    );

    req.body = { ...req.body, orderId: req.params.id }; // Append Order Id After Data Store In Order Table
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      currentStatus,
    };
    let originalDetails = getOriginalOrderDetails.length
      ? getOriginalOrderDetails[0]
      : null;
    await auditTrail.changeHistoryLogs("Order", "edit", req, originalDetails);
    logger.info(`The infusion order has been successfully saved! ${order})}.`);
    res.json({ message: "The order has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the infusion order. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const addManufactureDrug = async (req, res, next) => {
  try {
    const id = req.params.id;
    const manufactureDrugData = req.body;
    const productOrderId = req.params.productId;

    let getOriginalManufactureDetails =
      await auditTrail.getManufactureDrugDetails(req.params.id);

    // const auditTrailEntry = await auditTrail.auditlogs(
    //   "ManufactureDrug",
    //   "edit",
    //   req
    // );

    const order = await orderService.addManufactureDrug(
      id,
      manufactureDrugData,
      productOrderId
    );

    await TreatmentService.updateTreatmentStatus(
      manufactureDrugData.treatmentId,
      manufactureDrugData.status
    );

    let originalDetails = getOriginalManufactureDetails.length
      ? getOriginalManufactureDetails[0]
      : null;

    req.body = { ...req.body, productId: req.params.productId }; // For change the shipment Id
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      currentStatus,
    };
    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;

    await auditTrail.changeHistoryLogs("Product", "add", req, originalDetails);
    logger.info(
      `The order for manufacturing the drug has been successfully saved! ${order})}.`
    );
    res.json({ message: "The order has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the Order for Manufacturing the Drug. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const updateShipmentBySampleId = async (req, res, next) => {
  try {
    const id = req.params.id;
    const shipmentData = req.body;

    let getOriginalShipmentDetails = await auditTrail.getSampleShipmentDetails(
      req.params.id
    );

    let getAttributeExtensionDetails =
      await auditTrail.getAttributeExtensionOfShipment(
        req.body.sampleShipmentId
      );

    let originalDetails = getOriginalShipmentDetails.length
      ? { ...getOriginalShipmentDetails[0], ...getAttributeExtensionDetails }
      : null;

    const order = await orderService.updateShipmentBySampleId(id, shipmentData);

    await TreatmentService.updateTreatmentStatus(
      shipmentData.treatmentId,
      shipmentData.status
    );

    req.body = { ...req.body, shipmentId: req.body.sampleShipmentId }; // For change the shipment Id

    let actualPickupDateTimeInISO = req.body.actualPickupDateTime
      ? moment(req.body.actualPickupDateTime).toISOString()
      : null;

    let actualDeliveryDateTimeInISO = req.body.actualDeliveryDateTime
      ? moment(req.body.actualDeliveryDateTime).toISOString()
      : null;

    req.body = {
      ...req.body,
      actualPickupDateTime: actualPickupDateTimeInISO,
      actualDeliveryDateTime: actualDeliveryDateTimeInISO,
    };

    let currentStatus = req.body.status;

    req.body = {
      ...req.body,
      currentStatus,
    };

    delete req.body.sampleShipmentId;

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;

    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;

    await auditTrail.changeHistoryLogs(
      "Shipment",
      "edit",
      req,
      originalDetails
    );

    // const auditTrailEntry = await auditTrail.auditlogs(
    //   "SampleBookShipment",
    //   "edit",
    //   req
    // );
    // await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(
      `The order for Shipment has been successfully saved! ${order})}.`
    );
    res.json({ message: "The Shipment has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Shipment ID already exists`);
      return res.status(400).json({ error: "This Shipment ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the Order for Shipment. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const updateShipmentByProductId = async (req, res, next) => {
  try {
    const id = req.params.id;
    const shipmentData = req.body;

    let getOriginalShipmentDetails =
      await auditTrail.getProductSampleShipmentDetails(req.params.id);

    let getAttributeExtensionDetails =
      await auditTrail.getAttributeExtensionOfShipment(
        req.body.productShipmentID
      );

    let originalDetails = getOriginalShipmentDetails.length
      ? { ...getOriginalShipmentDetails[0], ...getAttributeExtensionDetails }
      : null;

    const order = await orderService.updateShipmentByProductId(
      id,
      shipmentData
    );
    await TreatmentService.updateTreatmentStatus(
      shipmentData.treatmentId,
      shipmentData.status
    );

    req.body = { ...req.body, shipmentId: req.params.id }; // For change the shipment Id
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      currentStatus,
    };

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;
    await auditTrail.changeHistoryLogs(
      "Shipment",
      "edit",
      req,
      originalDetails
    );

    // await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(
      `The order for Shipment has been successfully saved! ${order})}.`
    );
    res.json({ message: "The Shipment has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Shipment ID already exists`);
      return res.status(400).json({ error: "This Shipment ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the Order for Shipment. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const updateShipmentBySample = async (req, res, next) => {
  try {
    const id = req.params.id;
    const shipmentData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs("Sample", "edit", req);
    const order = await orderService.updateShipmentBySample(id, shipmentData);

    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(
      `The order for Shipment has been successfully updated! ${order})}.`
    );
    res.json({ message: "The Shipment has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Shipment ID already exists`);
      return res.status(400).json({ error: "This Shipment ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the Order for Shipment. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const updateShipmentByProduct = async (req, res, next) => {
  try {
    const id = req.params.id;
    const shipmentData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs(
      "BookShipment",
      "edit",
      req
    );
    const order = await orderService.updateShipmentByProduct(id, shipmentData);

    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(
      `The order for shipment of the product has been successfully updated! ${order})}.`
    );
    res.json({ message: "The Shipment has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Shipment ID already exists`);
      return res.status(400).json({ error: "This Shipment ID already exists" });
    }
    logger.error(
      `An error occurred while attempting to save the Order for Shipment of the product. ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const withdrawOrder = async (req, res, next) => {
  try {
    const obj = {
      treatmentId: req.params.treatmentId,
      orderId: req.params.id,
      status: { step: "DrugProductOrder", status: 20 },
    };
    const auditTrailEntry = await auditTrail.auditlogs(
      "WithdrawOrder",
      "edit",
      req
    );
    const order = await orderService.withdrawOrder(obj);
    logger.info(
      `Order withdrawn successfully: Treatment ID: ${req.params.treatmentId}, Order ID: ${req.params.orderId}`
    );

    await auditTrail.insertAuditTrail(auditTrailEntry);
    res.json({
      message: "The Order has been withdrawn successfully..!",
      order,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(
        `This Order ID ${req.params.orderId} already exists, Error: ${error.message}`
      );
      return res.status(400).json({ error: "This Order ID already exists" });
    }
    logger.error(
      `Error withdrawing Order: Treatment ID: ${req.params.treatmentId}, Order ID: ${req.params.orderId}, Error: ${error.message}`
    );

    res.status(500).json({ error: error.message });
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const obj = {
      treatmentId: req.params.treatmentId,
      orderId: req.params.id,
      status: req.body,
    };
    const auditTrailEntry = await auditTrail.auditlogs("Order", "edit", req);
    const order = await orderService.updateOrderStatus(obj);
    logger.info(
      `Order status updated successfully: Treatment ID: ${req.params.treatmentId}, Order ID: ${req.params.id}, Status: ${obj.status}`,
      { sourceFile: __filename, line: getCurrentLine().line }
    );

    if (auditTrailEntry) {
      await auditTrail.insertAuditTrail(auditTrailEntry);
    }

    res.json({
      message: "The Order status has been updated successfully.!",
      order,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(
        `This Order ID ${req.params.id} already exists, Error: ${error.message}`
      );
      return res.status(400).json({ error: "This Order ID already exists" });
    }
    logger.error(
      `Error in updating Order status: Treatment ID: ${req.params.treatmentId}, Order ID: ${req.params.id}, Error: ${error.message}`,
      { sourceFile: __filename, line: getCurrentLine().line }
    );

    res.status(500).json({ error: error.message });
  }
};

const getOrder = async (req, res, next) => {
  const orderId = req.params.id;
  try {
    const order = await orderService.getOrder(orderId);
    logger.info(
      `Order has been fetched successfully for Order ID:${orderId})}.`
    );
    res.status(200).json({ order });
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests for Order ID ${orderId}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getOrderByTreatmentId = async (req, res, next) => {
  const treatmentId = req.params.id;
  try {
    const order = await orderService.getOrderByTreatmentId(treatmentId);
    logger.info(
      `Order has been fetched successfully for Treatment ID:${treatmentId})}.`
    );
    res.status(200).json({ order });
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests for Treatment ID ${treatmentId}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getOrderAndTreatmentByOrderId = async (req, res, next) => {
  const orderId = req.params.id;
  try {
    const orderAndTreatment = await orderService.getOrderAndTreatmentByOrderId(
      orderId
    );
    logger.info(
      `Order has been fetched successfully for Order ID:${orderId})}.`
    );
    res.status(200).json({ orderAndTreatment });
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests for Order ID ${orderId}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const verifyid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrder(id);
    if (order && order.length > 0) {
      logger.info(`Duplicate key)}.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key)}.`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests verify. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const verifyBatchid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await orderService.getBatch(id);
    if (batch && batch.length > 0) {
      logger.info(`Duplicate key)}.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key)}.`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests verify batch id. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const submitOrder = async (req, res, next) => {
  try {
    const { orderId } = req.query;
    const { treatmentId } = req.body;

    const treatment = await TreatmentService.getTreatmentInfoOnly(treatmentId);
    const OrderRequestData = {
      treatmentId: treatmentId,
      organizationId: treatment[0].organizationId,
      orderId: orderId,
      loginUser: req.user,
      status: req.body.status,
    };

    let getOriginalOrderDetails = await auditTrail.getOrderDetailOnReview(
      req.query.orderId || req.body.orderId
    );
    const order = await orderService.submitOrder(OrderRequestData);
    logger.info(`Order successfully submitted for Order ID: ${orderId}`);
    await TreatmentService.updateTreatmentStatus(
      req.body.treatmentId,
      req.body.status
    );

    req.body = {
      ...req.body,
      orderId: req.query.orderId,
      collectionSiteName: getOriginalOrderDetails[0].collectionSiteName,
    }; // Append Order Id After Data Store In Order Table

    let originalDetails = getOriginalOrderDetails.length
      ? getOriginalOrderDetails[0]
      : null;

    let tempOriginalDetails = {};
    let tempRequestBody = {};
    let currentStatus = req.body.status;

    for (let key in req.body) {
      if (req.body.hasOwnProperty(key)) {
        // Use JSON.stringify for deep comparison of objects
        if (
          (req.body[key] || originalDetails[key]) &&
          JSON.stringify(req.body[key]) !== JSON.stringify(originalDetails[key])
        ) {
          tempOriginalDetails[key] = originalDetails[key]
            ? originalDetails[key]
            : null;
          tempRequestBody[key] = req.body[key] ? req.body[key] : null;
        }
      }
    }
    if (
      Object.keys(tempRequestBody).length &&
      Object.keys(tempOriginalDetails).length
    ) {
      originalDetails = {
        ...tempOriginalDetails,
        firstname: treatment[0].firstname,
        lastname: treatment[0].lastname,
        birthday: treatment[0].birthday,
        medicalId: treatment[0].medicalId,
        patientId: treatment[0].patientId,
        subjectId: treatment[0].subjectId,
        therapyName: treatment[0].therapyName,
        coiNumber: treatment[0].coiNumber,
        subjectId: treatment[0].subjectId,
        collectionSiteName: getOriginalOrderDetails[0].collectionSiteName,
      };
      req.body = {
        treatmentId: req.body.treatmentId,
        currentStatus,
        ...tempRequestBody,
      };
      await auditTrail.changeHistoryLogs("Order", "edit", req, originalDetails); // Seperate Method For Change History Logs
    }
    // const getAuditTrailBody = await auditTrail.auditlogs("Order", "edit", req);
    // await auditTrail.insertAuditTrail(getAuditTrailBody);
    logger.info(`Order process completed for Order ID: ${orderId}`);
    res.json({ message: "The order has been saved successfully..!", order });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(
      `An error occurred while completing the order process for Order ID: ${orderId}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const bookShipment = async (req, res, next) => {
  try {
    const shipmentData = req.body;

    const shipment = await orderService.saveShipment(shipmentData);
    logger.info(`The shipment has been saved successfully..!)}.`);
    res.json({
      message: "The shipment has been saved successfully..!",
      shipment,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This shipment ID already exists`);
      return res.status(400).json({ error: "This shipment ID already exists" });
    }
    logger.error(
      `An error occurred while saving the Shipment: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const verifyShipmentId = async (req, res, next) => {
  const { id } = req.params;
  try {
    const shipment = await orderService.getShipment(id);
    if (shipment && shipment.length > 0) {
      logger.info(`Duplicate key)}.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key)}.`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(
      `Error while fetching Order access requests verify shipment id: ${id}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const shipmentByOrderId = async (req, res, next) => {
  const orderId = req.params.id;
  try {
    const order = await orderService.shipmentByOrderId(orderId);
    logger.info(
      `Shipment has been fetched successfully for Order ID:${orderId})}.`
    );
    res.status(200).json({ order });
  } catch (error) {
    logger.error(
      `Error while fetching shipment access requests for Order ID ${orderId}. details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const addbooksampleshipment = async (req, res, next) => {
  try {
    const shipmentData = req.body;
    const shipment = await orderService.saveBookSampleShipment(shipmentData);
    const getDetailsByPickUpSiteId = await orderService.getDetailsBySiteId(
      req.body.pickSiteId
    );
    const getDetailsByDeliveryUpSiteId = await orderService.getDetailsBySiteId(
      req.body.deliverySiteId
    );

    //For update in audit trail the shipment
    if (shipment && shipment.shipmentDetails && shipment.shipmentDetails[0]) {
      req.body = {
        ...req.body,
        sampleType: shipment.shipmentDetails[0].sampleType,
        shipmentId: shipment.shipmentDetails[0].shipmentId,
        waybillUrl: shipment.shipmentDetails[0].waybillUrl,
      };
    }
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      samplePickupSiteId: getDetailsByPickUpSiteId[0].siteId,
      samplePickupSiteName: getDetailsByPickUpSiteId[0].siteName,
      samplePickupAddress1: getDetailsByPickUpSiteId[0].street1,
      samplePickupAddress2: getDetailsByPickUpSiteId[0].street2,
      samplePickupCity: getDetailsByPickUpSiteId[0].city,
      samplePickupCity: getDetailsByPickUpSiteId[0].state,
      samplePickupCountry: getDetailsByPickUpSiteId[0].country,
      samplePickupZip: getDetailsByPickUpSiteId[0].zip,
      sampleDeliverySiteId: getDetailsByDeliveryUpSiteId[0].siteId,
      sampleDeliverySiteName: getDetailsByDeliveryUpSiteId[0].siteName,
      sampleDeliveryAddress1: getDetailsByDeliveryUpSiteId[0].street1,
      sampleDeliveryAddress2: getDetailsByDeliveryUpSiteId[0].street2,
      sampleDeliveryCity: getDetailsByDeliveryUpSiteId[0].city,
      sampleDeliveryCity: getDetailsByDeliveryUpSiteId[0].state,
      sampleDeliveryCountry: getDetailsByDeliveryUpSiteId[0].country,
      sampleDeliveryZip: getDetailsByDeliveryUpSiteId[0].zip,
      currentStatus,
    };
    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;
    await auditTrail.changeHistoryLogs("Shipment", "add", req, null);

    // await auditTrail.auditlogs("SampleBookShipment", "add", req);

    await TreatmentService.updateTreatmentStatus(
      shipmentData.treatmentId,
      shipmentData.status
    );

    // await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`The shipment has been saved successfully..!)}.`);
    res.json({
      message: "The shipment has been saved successfully..!",
      shipment,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This shipment ID already exists`);
      return res.status(400).json({ error: "This shipment ID already exists" });
    }
    logger.error(
      `An error occurred while saving the Shipment: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const addBookProductShipment = async (req, res, next) => {
  try {
    const shipmentData = req.body;

    const shipment = await orderService.saveBookProductShipment(shipmentData);
    const getDetailsByPickUpSiteId = await orderService.getDetailsBySiteId(
      req.body.PickSiteId
    );
    const getDetailsByDeliveryUpSiteId = await orderService.getDetailsBySiteId(
      req.body.deliverySiteId
    );
    if (shipment && shipment.shipmentDetails && shipment.shipmentDetails[0]) {
      req.body = {
        ...req.body,
        shipmentId: shipment.shipmentDetails[0].shipmentId,
      };
    }
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      productPickupSiteId: getDetailsByPickUpSiteId[0].siteId,
      productPickupSiteName: getDetailsByPickUpSiteId[0].siteName,
      productPickupAddress1: getDetailsByPickUpSiteId[0].street1,
      productPickupAddress2: getDetailsByPickUpSiteId[0].street2,
      productPickupCity: getDetailsByPickUpSiteId[0].city,
      productPickupCity: getDetailsByPickUpSiteId[0].state,
      productPickupCountry: getDetailsByPickUpSiteId[0].country,
      productPickupZip: getDetailsByPickUpSiteId[0].zip,
      productDeliverySiteId: getDetailsByDeliveryUpSiteId[0].siteId,
      productDeliverySiteName: getDetailsByDeliveryUpSiteId[0].siteName,
      productDeliveryAddress1: getDetailsByDeliveryUpSiteId[0].street1,
      productDeliveryAddress2: getDetailsByDeliveryUpSiteId[0].street2,
      productDeliveryCity: getDetailsByDeliveryUpSiteId[0].city,
      productDeliveryCity: getDetailsByDeliveryUpSiteId[0].state,
      productDeliveryCountry: getDetailsByDeliveryUpSiteId[0].country,
      productDeliveryZip: getDetailsByDeliveryUpSiteId[0].zip,
      currentStatus,
    };
    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;
    await auditTrail.changeHistoryLogs("Shipment", "add", req, null);

    await TreatmentService.updateTreatmentStatus(
      shipmentData.treatmentId,
      shipmentData.status
    );
    logger.info(`The shipment has been saved successfully..!)}.`);
    res.json({
      message: "The shipment has been saved successfully..!",
      shipment,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This shipment ID already exists`);
      return res.status(400).json({ error: "This shipment ID already exists" });
    }
    logger.error(
      `An error occurred while saving the Shipment: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const bookSampleShipmentForBlueSquad = async (req, res, next) => {
  try {
    const shipmentData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs(
      "BookShipment",
      "edit",
      req
    );
    const shipment = await orderService.bookSampleShipmentForBlueSquad(
      shipmentData
    );

    // TO-DO: temporarily disable audit trail
    // await auditTrail.insertAuditTrail(auditTrailEntry);

    if (logger.isDebugEnabled) {
      logger.debug(`Get Shipment---> ${shipment}`);
    }
    res.json({
      message: "The shipment has been booked successfully..!",
      shipment,
    });
  } catch (error) {
    logger.error(
      `Error in bookSampleShipmentForBlueSquad: ${error.message}`,
      error
    );
    // console.log("<---error--->", error);
    res.status(500).json({ error: error });
  }
};

const getbookshipmentinfo = async (req, res, next) => {
  try {
    const treatmentId = req.params.id;
    const bookshipmentInfo = await orderService.getbookshipmentinfo(
      treatmentId
    );
    logger.info(`The shipment has been fetched successfully..!)}.`);
    res.status(200).json({ bookshipmentInfo });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the sample shipment for BlueSquad: ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const addcollectsample = async (req, res, next) => {
  try {
    const collectSampleData = req.body;

    const id = req.params.id;

    let getOriginalSampleDetails = await auditTrail.getCollectSampleDetails(id);

    const collectSample = await orderService.addCollectSample(
      collectSampleData,
      id
    );

    await TreatmentService.updateTreatmentStatus(
      collectSampleData.treatmentId,
      collectSampleData.status
    );

    let originalDetails = getOriginalSampleDetails.length
      ? getOriginalSampleDetails[0]
      : null;

    req.body = { ...req.body, sampleId: req.params.id };
    let currentStatus = req.body.status;
    req.body = {
      ...req.body,
      currentStatus,
    };

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body?.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });

    req.body = { ...req.body, ...allAttributeKeyValuePair };

    delete req.body.attributeExtension;

    await auditTrail.changeHistoryLogs("Sample", "add", req, originalDetails);

    // const auditTrailEntry = await auditTrail.auditlogs(
    //   "CollectSample",
    //   "edit",
    //   req
    // );

    // await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`The order has been saved successfully..!)}.`);
    res.json({
      message: "The order has been saved successfully..!",
      collectSample,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This order ID already exists`);
      return res.status(400).json({ error: "This order ID already exists" });
    }
    logger.error(`An error occurred while saving the Order: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getcollectsample = async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const collectsample = await orderService.getcollectsample(orderId);
    logger.info(`The sample has been fetched successfully..!)}.`);
    res.status(200).json({ collectsample });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the sample for BlueSquad: ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const getbookshipmentdetails = async (req, res, next) => {
  try {
    const sampleId = req.params.id;
    const therapyId = req.params.therapyId;
    const bookshipmentdetails = await orderService.getbookshipmentdetails(
      sampleId
    );
    const entityTypeShipment = await TherapyService.getAttributeExtension(
      therapyId,
      "Shipment",
      bookshipmentdetails[0]?.shipmentId
    );
    // const entityTypeShipment = await TherapyService.getAttributeExtensionByEntityId(therapyId, 'Shipment',bookshipmentdetails[0]?.shipmentId ? bookshipmentdetails[0]?.shipmentId : 0)
    logger.info(`The sample details has been fetched successfully..!)}.`);
    res.status(200).json({ bookshipmentdetails, entityTypeShipment });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the sample details for BlueSquad: ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const getbookshipmentProddetails = async (req, res, next) => {
  try {
    const productOrderId = req.params.id;
    const therapyId = req.params.therapyId;
    const bookshipmentProddetails =
      await orderService.getbookshipmentProddetails(productOrderId);
    const entityTypeShipment = await TherapyService.getAttributeExtension(
      therapyId,
      "Shipment",
      bookshipmentProddetails[0]?.shipmentId
    );
    // const entityTypeShipment = await TherapyService.getAttributeExtensionByEntityId(therapyId, 'Shipment',bookshipmentProddetails[0]?.shipmentId ? bookshipmentProddetails[0]?.shipmentId : 0)
    logger.info(
      `The shipment product details has been fetched successfully..!)}.`
    );
    res.status(200).json({ bookshipmentProddetails, entityTypeShipment });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the sample product details for BlueSquad: ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const getTreatmentOrderWorkStatusDetails = async (req, res, next) => {
  try {
    const treatmentId = req.params.treatmentId;
    const orderId = req.params.orderId;
    const getTreatmentOrderWorkDetails =
      await orderService.getTreatmentOrderWorkStatusDetails(
        treatmentId,
        orderId
      );
    logger.info(
      `The Treatment Order Work Status details have been successfully fetched!)}.`
    );
    res.status(200).json({ getTreatmentOrderWorkDetails });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the Treatment Order Work Status details for BlueSquad: ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const getDrugProductList = async (req, res, next) => {
  try {
    const { page, pagesize, totalcount } = req.query;

    const filter = {
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
      loginUser: req.user,
    };

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }

    const getAllDrugProductList = await orderService.getDrugProductList(filter);
    logger.info(`Drug product list fetch successfully..!)}.`);
    res.status(200).json({
      message: "Drug product list fetch successfully",
      data: getAllDrugProductList,
    });
  } catch (error) {
    logger.error(
      `An error occurred while fetching the drug product. ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

const updateByDrugProductId = async (req, res, next) => {
  try {
    const drugProduct = req.body;
    const getDrugProduct = await orderService.updateByDrugProductId(
      req.params.id,
      drugProduct
    );
    logger.info(`Drug product updated successfully..!)}.`);
    res.status(200).json({
      message: "Drug product updated successfully",
      data: getDrugProduct,
    });
  } catch (error) {
    console.log(error);
    logger.error(
      `An error occurred while updated the drug product. ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};
const getDrugProductById = async (req, res, next) => {
  const productId = req.params.id;
  try {
    const getProductDetails = await orderService.getDrugProductById(productId);
    logger.info(
      `Drug product details fetch successfully for Product ID: ${productId})}.`
    );
    res.status(200).json({ getProductDetails });
  } catch (error) {
    logger.error(
      `An error occurred while fetch the drug product for ID: ${productId}. ${error.message}`,
      error
    );
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  orderlist,
  add,
  edit,
  getOrder,
  verifyid,
  verifyBatchid,
  submitOrder,
  bookShipment,
  verifyShipmentId,
  shipmentByOrderId,
  getOrderByTreatmentId,
  getOrderAndTreatmentByOrderId,
  addbooksampleshipment,
  getbookshipmentinfo,
  addcollectsample,
  getcollectsample,
  addManufactureDrug,
  updateInfuisondate,
  getbookshipmentdetails,
  updateShipmentBySampleId,
  updateShipmentByProductId,
  getbookshipmentProddetails,
  getTreatmentOrderWorkStatusDetails,
  coiReport,
  withdrawOrder,
  updateOrderStatus,
  bookSampleShipmentForBlueSquad,
  addBookProductShipment,
  updateShipmentBySample,
  updateShipmentByProduct,
  getCoiListOfTreatment,
  getDrugProductList,
  updateByDrugProductId,
  getDrugProductById,
};
