const { use } = require('react');
const AccessRequestsService = require('../services/access-requests');
const jwt = require('jsonwebtoken');
const logger = require("../util/logger");
const auditTrail = require('../middlewares/auditlogs');

const save = async (req, res, next) => {
  const { userId, therapyId, justification } = req.body;
  try {
    const AccessRequestsData = {
      userId: userId,
      therapyId: therapyId,
      justification: justification,
      loginUser: req.user,
    };

    const user = await AccessRequestsService.save(AccessRequestsData);
    await auditTrail.auditlogs("therapy_access_request", "add", req);
    logger.info(
      `Therapy access request saved successfully for User ID: ${userId} and Therapy ID: ${therapyId}.`
    );
    res.json({ message: "The user has been saved successfully..!", user });
  } catch (error) {
    logger.error(
      `Error saving therapy access request for User ID: ${req.body.userId}. Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const list = async (req, res, next) => {
  try {
    // Retrieve the organizationid from the query parameters
    // const { organizationid, excludeorgid } = req.query;

    const filter = {
      loginUser: req.user,
    };

    const therapylist = await AccessRequestsService.getAll(filter);
    logger.info(
      `Therapy access request list fetched successfully: ${JSON.stringify(
        therapylist
      )}.`
    );
    res.json({ therapylist });
  } catch (error) {
    // Handle any errors that occur
    logger.error(`Error while fetching access requests list: ${error.message}`);
    res.status(500).json({ error: error.message });
    // next(error);
  }
};

const getByUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await AccessRequestsService.getByUser(userId);
    logger.info(
      `Therapy access request fetched successfully for User ID: ${userId}.`
    );
    res.status(200).json({ user });
  } catch (error) {
    logger.error(
      `Error while fetching therapy access request for User ID: ${req.params.id}. Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const deleteAccess = async (req, res, next) => {
  try {
    const userId = req.params.userid;
    const therapyId = req.params.id;
    const result = await AccessRequestsService.deleteAccess(userId, therapyId);

    if (result) {
      logger.info(`The ${userId} has been deleted successfully .`);
      res.json({ message: "The user has been deleted successfully." });
    } else {
      logger.info(`The ${userId} not found .`);
      res.status(404).json({ error: "User not found." });
    }
  } catch (e) {
    logger.error(
      `Error while delete therapy access for User ID: ${req.params.userid}. Details: ${e.message}`
    );
    res.status(500).json({ error: e.message });
  }
};

const revokeTherapy = async (req, res, next) => {
  const { therapyId, userId } = req.body;
  try {
    const result = await AccessRequestsService.revokeTherapy(userId, therapyId);
    if (result) {
      logger.info(`The ${therapyId} has been revoked successfully .`);
      res.json({ message: "Therapy has been reverted successfully" });
    } else {
      logger.info(`The ${therapyId} not found .`);
      res.status(404).json({ error: "Therapy not found." });
    }
  } catch (error) {
    logger.error(
      `Error while revoke therapy: ${therapyId}. Details: ${error.message}`
    );
    res.status(500).json({ error: e.message });
  }
};



module.exports = { save, list, getByUser, deleteAccess, revokeTherapy };