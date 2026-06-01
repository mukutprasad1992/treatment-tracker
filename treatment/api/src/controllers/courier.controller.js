const CourierService = require('../services/courier');
const auditTrail = require('../middlewares/auditlogs');
const logger = require("../util/logger");

const courierList = async (req, res, next) => {
  try {
    let Courierlist;
    if (req.query.therapyId) {
      Courierlist = await CourierService.getCouriersByTherapy(
        req.query.therapyId
      );
    } else {
      Courierlist = await CourierService.getAllCourier();
    }
    logger.info(`Courier list has been fetched successfully.`);
    res.status(200).json({ Courierlist });
  } catch (error) {
    logger.error(
      `Error while fetching Courier access requests list: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const add = async (req, res, next) => {
  try {
    const courierData = req.body;
    const courier = await CourierService.add(courierData);

    await auditTrail.auditlogs("Courier", "add", req);
    logger.info(
      `'The Courier details has been saved successfully. ${courier})}.`
    );
    res.json({
      message: "The Courier details has been saved successfully..!",
      courier,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This courier ID already exists: ${error.message}`);
      return res.status(400).json({ error: "This courier ID already exists" });
    }
    logger.error(
      `An error occurred while saving the courier: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const deleteCourier = async (req, res, next) => {
  try {
    const auditTrailEntry = await auditTrail.auditlogs(
      "Courier",
      "delete",
      req
    );
    await CourierService.deleteCourier(req.params.id);
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`Courier deleted successfully.`);
    res.json({ message: "Courier deleted successfully" });
  } catch (error) {
    logger.error(`Error deleting Courier: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const edit = async (req, res, next) => {
  const id = req.params.id;
  try {
    const courierData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs("Courier", "edit", req);
    const courier = await CourierService.edit(id, courierData);
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(
      `The  courier id: ${req.params.id} has been updated successfully .`
    );
    res.json({
      message: "The Courier has been updated successfully..!",
      courier,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(
        `This Courier ID already exists ${req.params.id}: ${error.message}`
      );
      return res.status(400).json({ error: "This Courier ID already exists" });
    }
    logger.error(`Error editing courier ID ${req.params.id}: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const verifyid = async (req, res, next) => {
  const { id } = req.params;
  try {
    const courier = await CourierService.getCourier(id);
    if (courier && courier.length > 0) {
      logger.info(`Duplicate key.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key.`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(`Error verifying courier ID: ${id} - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  courierList,
  add,
  deleteCourier,
  edit,
  verifyid,
};