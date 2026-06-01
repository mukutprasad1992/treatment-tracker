const auditTrail = require("../middlewares/auditlogs");
const logger = require("../util/logger");
const attributeExtenstionService = require("../services/attributeExtenstion");

const addAttributeExtenstion = async (req, res, next) => {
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
    } = req.body;

    const attributeExtenstionData = {
      therapyId,
      name,
      entityType,
      dataType,
      defaultValue,
      defaultLabel,
      constraints,
      required,
    };

    const attributeExtenstion =
      await attributeExtenstionService.addAttributeExtension(
        attributeExtenstionData
      );
    logger.info(`The Attribute Extenstion has been saved successfully..!`);
    res.json({
      message: "The Attribute Extenstion has been saved successfully..!",
      attributeExtenstion,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(
        `An error occurred while saving the Attribute Extension: ${error.message}`
      );
      return res.status(400).json({ error: "" });
    }
    logger.error(
      `An error occurred while saving the Attribute Extension: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getAttributeExtenstionById = async (req, res, next) => {
  try {
    const attributeExtenstionId = req.params.id;
    const getAttributeExtenstion =
      await attributeExtenstionService.getAttributeExtenstionById(
        attributeExtenstionId
      );
    logger.info(`The ${req.params.id} has been fetched successfully .`);
    res.status(200).json({ getAttributeExtenstion });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the Attribute Extension for the specified ID: ${req.params.id}. Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getAttributeExtenstion = async (req, res, next) => {
  try {
    const { type } = req.query;
    const { therapyId } = req.params;
    const allAttributeExtenstion =
      await attributeExtenstionService.getAttributeExtenstion(therapyId, type);
    const updatedAttributeExtension = allAttributeExtenstion.map((item) => ({
      ...item,
      constraints: JSON.stringify(item.constraints),
    }));
    logger.info(`The Attribute Extension list has been fetched successfully .`);
    res.status(200).json({ allAttributeExtenstion: updatedAttributeExtension });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the Attribute Extension  Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const updateAttributeExtenstion = async (req, res, next) => {
  try {
    const attributeExtenstionId = req.params.id;
    const attributeExtenstionData = req.body;
    const attributeExtension =
      await attributeExtenstionService.updateAttributeExtenstion(
        attributeExtenstionId,
        attributeExtenstionData
      );
    logger.info(
      `The  Attribute Extension ${attributeExtenstionId} has been updated successfully .`
    );
    return res.status(200).json({
      message: "Attribute extension updated successfully.",
      attributeExtension,
    });
  } catch (error) {
    logger.error(
      `Error editing attribute extenstion ID ${attributeExtenstionId}: ${error.message}`
    );

    res.status(500).json({ error: error.message });
  }
};

const deleteAttributeExtenstionById = async (req, res, next) => {
  try {
    const attributeExtenstionById = req.params.id;

    const getIdAlreadyInUse =
      await attributeExtenstionService.checkAttributeExtenstionById(
        attributeExtenstionById
      );

    if (getIdAlreadyInUse.status) {
      logger.info(
        `Attribute ID ${attributeExtenstionById} exists in another table.`
      );
      res.status(409).json({
        message: getIdAlreadyInUse.message,
      });
      return;
    }

    const result =
      await attributeExtenstionService.deleteAttributeExtenstionById(
        attributeExtenstionById
      );
    if (result) {
      logger.info(
        `Attribute extension ${attributeExtenstionById} has been deleted successfully.`
      );
      res.json({
        message: "The attribute extenstion has been deleted successfully.",
      });
    } else {
      logger.warn(
        `Attempted to delete non-existent attribute ID: ${attributeExtenstionById}`
      );
      res.status(404).json({ error: "Attribute extenstion not found." });
    }
  } catch (error) {
    logger.error(
      `Error deleting attribute ID ${attributeExtenstionById}: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};
module.exports = {
  addAttributeExtenstion,
  getAttributeExtenstionById,
  getAttributeExtenstion,
  updateAttributeExtenstion,
  deleteAttributeExtenstionById,
};
