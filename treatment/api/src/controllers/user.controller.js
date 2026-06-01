const { use } = require('react');
const UserService = require('../services/user');
const logger = require("../util/logger");
const auditTrail = require('../middlewares/auditlogs');


const verifyid = async (req, res, next) => {
    try {
        const loginUser = req.user;
        const { id } = req.params;
        const user = await UserService.getuser(id, loginUser, true);
        if ((user && user.length > 0) || user?.userId?.length > 0) {
            logger.info(`Duplicate key check: User ID ${id} exists.`);
            res.status(200).json({ message: 'Duplicate key', isDuplicate: true });
        } else {
            logger.info(`Duplicate key check: User ID ${id} is unique.`);
            res.status(200).json({ message: 'Unique key', isDuplicate: false });
        }
    } catch (error) {
        logger.error(`Error checking user ID ${id}: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { isEdit, userId } = req.query;
    const loginUser = req.user;
    const { emailId } = req.body;
    if (isEdit) {
      const email = await UserService.getEmailOnEdit(
        emailId,
        userId,
        loginUser,
        true
      );
      if ((email && email.length > 0) || email?.email?.length > 0) {
        logger.info(`Duplicate key check: email ID ${emailId} exists.`);
        res.status(200).json({ message: "Duplicate key", isDuplicate: true });
      } else {
        logger.info(`Duplicate key check: email ID ${emailId} is unique.`);
        res.status(200).json({ message: "Unique key", isDuplicate: false });
      }
    } else {
      const email = await UserService.getEmail(emailId, loginUser, true);
      if ((email && email.length > 0) || email?.email?.length > 0) {
        logger.info(`Duplicate key check: email ID ${emailId} exists.`);
        res.status(200).json({ message: "Duplicate key", isDuplicate: true });
      } else {
        logger.info(`Duplicate key check: email ID ${emailId} is unique.`);
        res.status(200).json({ message: "Unique key", isDuplicate: false });
      }
    }
    
  } catch (error) {
    logger.error(`Error checking user ID ${emailId}: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const list = async (req, res, next) => {
  try {
    const { organizationid, excludeorgid, page, pagesize, totalcount } =
      req.query;

    const filter = {
      organizationid: organizationid,
      excludeorgid: excludeorgid,
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
      loginUser: req.user,
    };

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }
    const alluserlist = await UserService.getAllUsers(filter);

    logger.info(`Fetched user list`);
    res.json({ alluserlist });
  } catch (error) {
    // next(error);
    logger.error(
      `Error while fetching User access requests list: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getUser = async (req, res, next) => {
  const userId = req.params.id;
  try {
    const loginUser = req.user;
    const user = await UserService.getuser(userId, loginUser);
    logger.info(`Fetched user details for user ID: ${userId}`);
    res.status(200).json({ user });
  } catch (error) {
    logger.error(`Error fetching user ID ${userId}: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const add = async (req, res, next) => {
  try {
    const userData = req.body;
    const errors = validateUserData(userData, false);
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation errors", errors });
    }

    const user = await UserService.add(userData);
    if (logger.isSillyEnabled()) {
      logger.silly(`User added successfully: ${JSON.stringify(userData)}`);
    }
    await auditTrail.auditlogs("User", "add", req);
    return res.json({
      message: "The user has been saved successfully..!",
      user,
    });
  } catch (error) {
    logger.error(`Error adding user: ${error.message}`);

    if (error.message.includes("Duplicate entry")) {
      return res.status(400).json({ error: "This user ID already exists" });
    }

    if (error.message.includes("Roles are required.")) {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
};

const edit = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs("User", "edit", req);

    const errors = validateUserData(userData, true);

    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation errors", errors });
    }

    const user = await UserService.edit(id, userData);
    if (logger.isLevelEnabled("debug")) {
      logger.debug(
        `User edited successfully: ${JSON.stringify(
          userData
        )} for user ID: ${id}`
      );
    }
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`The user has been saved successfully..!`);
    return res.json({
      message: "The user has been saved successfully..!",
      user,
    });
  } catch (error) {
    logger.error(`Error editing user ID ${error}`);

    if (
      error.message.includes("Duplicate entry") &&
      error.message.includes("@")
    ) {
      return res.status(400).json({ error: "This email Id already exists" });
    }

    if (error.message.includes("Duplicate entry")) {
      return res.status(400).json({ error: "This user ID already exists" });
    }

    if (error.message.includes("Roles are required.")) {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
};

const deleteUser = async (req, res, next) => {
  const userId = req.params.id;
  try {
    const auditTrailEntry = await auditTrail.auditlogs("User", "delete", req);
    const result = await UserService.delete(userId);

    if (result) {
      logger.info(`User ID ${userId} deleted successfully.`);
      await auditTrail.insertAuditTrail(auditTrailEntry);
      res.json({ message: "The user has been deleted successfully." });
    } else {
      logger.warn(`Attempted to delete non-existent user ID: ${userId}`);
      res.status(404).json({ error: "User not found." });
    }
  } catch (error) {
    logger.error(`Error deleting user ID ${userId}: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const preferences = async (req, res, next) => {
  try {
    const id = req.params.id;
    const preferences = req.body;

    const result = await UserService.savePreferences(id, preferences);
    logger.info(`User preferences saved for user ID: ${id}`);
    res.json({
      message: "The user preferences has been saved successfully..!",
      result,
    });
  } catch (error) {
    logger.error(
      `Error saving preferences for user ID ${id}: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const validateUserData = (userData, isEdit) => {
  let errors = [];
  if (!userData.userId || userData.userId.trim() === "") {
    errors.push("User ID is required");
  }

  if (!userData.organizationId || userData.organizationId.trim() === "") {
    errors.push("Organization ID is required");
  }

  if (!userData.firstName || userData.firstName.trim() === "") {
    errors.push("First name is required");
  }

  if (!userData.lastName || userData.lastName.trim() === "") {
    errors.push("Last name is required");
  }

  if (!userData.email || userData.email.trim() === "") {
    errors.push("email is required");
  }

  // if (!userData.phone || userData.phone.trim() === "") {
  //     errors.push("phone is required");
  // }

  if (!isEdit && (!userData.password || userData.password.trim() === "")) {
    errors.push("password is required");
  }

  if (!userData.countryCode || userData.countryCode.trim() === "") {
    errors.push("country code is required");
  }

  if (
    !userData.roles ||
    !Array.isArray(userData.roles) ||
    userData.roles.length === 0
  ) {
    errors.push("At least one role is required");
  }

  return errors;
};

module.exports = {
  verifyid,
  list,
  add,
  getUser,
  edit,
  deleteUser,
  preferences,
  verifyEmail,
};