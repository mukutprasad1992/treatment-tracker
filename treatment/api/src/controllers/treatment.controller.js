const auditTrail = require("../middlewares/auditlogs");
const TherapyService = require("../services/therapy");
const TreatmentService = require("../services/treatment");
const logger = require("../util/logger");

const treatmentList = async (req, res, next) => {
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
    const Treatmentlist = await TreatmentService.getAllTreatment(filter);
    if (logger.isSillyEnabled()) {
      logger.silly(`Fetching treatment list with filter: ${JSON.stringify(filter)}`);
    }
    res.status(200).json({ Treatmentlist });
  } catch (error) {
    console.error("Error:", error);
    logger.error(`Error fetching treatment list: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const updateTreatmentStatus = async (req, res, next) => {
  try {
    const { treatmentId, status, attributeExtension, auto_treat_Id } = req.body;
    const entityType = "Treatment";
    await TreatmentService.updateTreatmentStatus(treatmentId, status);
    await TherapyService.addAttributeExtension(attributeExtension,entityType,auto_treat_Id)
    res.json({
      message: "The Treatment status has been saved successfully..!",
    });
  } catch (error) {
    logger.error(`Error adding treatment: ${error.message}`);

    if (error.message.includes("Duplicate entry")) {
      return res
        .status(400)
        .json({ error: "This Treatment ID already exists" });
    }

    res.status(500).json({ error: error.message });
  }
};
const updateComment = async (req, res, next) => {
  try {
    const { treatmentId, comment } = req.body;

    await TreatmentService.updateComment(treatmentId, comment);
    res.json({
      message: "The comment has been saved successfully..!",
    });
  } catch (error) {
    logger.error(`Error adding comment: ${error.message}`);

    if (error.message.includes("Duplicate entry")) {
      return res
        .status(400)
        .json({ error: "This Treatment ID already exists" });
    }

    res.status(500).json({ error: error.message });
  }
};
const getAllShipment = async (req, res, next) => {
  try {
    const shipment =  await TreatmentService.getAllShipment();
    res.status(200).json({ shipment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const add = async (req, res, next) => {
  try {
    const loginUser = req.user;

    const {
      treatmentId,
      therapyId,
      HCPOrganizationId,
      subjectId,
      patientId,
      status,
      enrollmentDate,
      attributeExtension,
    } = req.body;

    //Sample {"step": "partientOnboardRequest", "status": 30}

    const TreatmentData = {
      treatmentId,
      therapyId,
      HCPOrganizationId,
      subjectId,
      patientId,
      loginUser,
      status,
      enrollmentDate,
      attributeExtension,
    };

    const Treatment = await TreatmentService.add(TreatmentData);

    // await TreatmentService.updateTreatmentStatus(treatmentId, status);
    //TODO create a function update treatment treatmentId, status
    if (logger.isSillyEnabled()) {
      logger.silly(`Adding treatment data: ${JSON.stringify(TreatmentData)}`);
    }

    let allAttributeKeyValuePair = {};

    const getAllAttributeExtention = req.body.attributeExtension;
    getAllAttributeExtention.forEach((attribute) => {
      allAttributeKeyValuePair[attribute.name] = attribute.value;
    });
    let patientDetails = {};
    if (req.body.patientId) {
      let getPatientDetails = await TreatmentService.getPatientDetails(
        req.body.patientId
      );

      if (getPatientDetails && getPatientDetails.length) {
        patientDetails = getPatientDetails[0];
      }
    }
    req.body = {
      ...req.body,
      ...patientDetails,
      currentStatus: req.body.status,
      ...allAttributeKeyValuePair,
      treatmentId: Treatment.treatmentResult[0].treatmentId,
    };

    delete req.body.attributeExtension;

    await auditTrail.changeHistoryLogs("Treatment", "add", req, null);

    //await auditTrail.auditlogs('Treatment', 'add',req);
    res.json({
      message: "The Treatment has been saved successfully..!",
      Treatment,
    });
  } catch (error) {
    logger.error(`Error adding treatment: ${error.message}`);

    if (error.message.includes("Duplicate entry")) {
      return res
        .status(400)
        .json({ error: "This Treatment ID already exists" });
    }

    res.status(500).json({ error: error.message });
  }
};

const verifyid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const Treatment = await TreatmentService.verify(id);
    if (Treatment && Treatment.length > 0) {
      logger.warn(`Duplicate key found for treatment ID: ${id}`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`No duplicate key found for treatment ID: ${id}`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(`Error verifying treatment ID: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const gettreatment = async (req, res, next) => {
  try {
    const treatmentIdId = req.params.id;
    const treatment = await TreatmentService.getTreatment(treatmentIdId);
    const therapyId = await treatment?.[0].therapyId;
    const treatmentRefId = await TreatmentService.getReferenceId(treatmentIdId);
    const entityTypeTreatment = await TherapyService.getAttributeExtension(
      therapyId,
      "Treatment",
      treatmentRefId[0]?.auto_treatmentId
    );
    const entityTypeOrder = await TherapyService.getAttributeExtension(
      therapyId,
      "Order",
      treatmentRefId[0]?.orderId
    );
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

    logger.info(`Fetching treatment for ID: ${treatmentIdId}`);
    res.status(200).json({
      treatment,
      entityTypeTreatment,
      entityTypeOrder,
      entityTypeProduct,
      entityTypeSample,
    });
  } catch (error) {
    logger.error(`Error fetching treatment: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  treatmentList,
  add,
  verifyid,
  gettreatment,
  updateTreatmentStatus,
  updateComment,
  getAllShipment
};
