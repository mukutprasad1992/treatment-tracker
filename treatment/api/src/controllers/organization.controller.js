const auditTrail = require("../middlewares/auditlogs");
const organizationService = require("../services/organization");
const logger = require("../util/logger");

const verifyid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const loginUser = req.user;
    const organization = await organizationService.getOrganization(
      id,
      loginUser,
      true
    );
    if (organization && organization.length > 0) {
      logger.info(`Duplicate key found for organization ID: ${id}`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key confirmed for organization ID: ${id}`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(`Error verifying organization ID: ${id} - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const organizationlist = async (req, res, next) => {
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
    const orglist = await organizationService.getAllOrganizations(filter);
    res.json({ orglist });
    if (logger.isSillyEnabled()) {
      logger.silly(
        `Fetched organization list with filter: ${JSON.stringify(
          filter
        )}. Result: ${JSON.stringify(orglist)}`
      );
    }
  } catch (error) {
    logger.error(`Error fetching organization list: ${error.message}`, {
      error,
    });
    res.status(500).json({ error: error.message });
    // next(error);
  }
};

const getOrganization = async (req, res, next) => {
  try {
    const loginUser = req.user;
    const organizationId = req.params.id;
    const organization = await organizationService.getOrganization(
      organizationId,
      loginUser
    );
    res.status(200).json({ organization });
    if (logger.isDebugEnabled) {
      logger.debug(`Successfully fetched organization with id: ${organizationId}`);
    }
  } catch (error) {
    logger.error(
      `Error fetching organization with id: ${organizationId}: ${error.message}`,
      { error }
    );
    res.status(500).json({ error: error.message });
    // next(error);
  }
};

const add = async (req, res, next) => {
  try {
    const organizationData = req.body;
    const errors = validateOrganizationData(organizationData);

    // If there are errors, respond with them
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation errors", errors });
    }

    const organization = await organizationService.add(organizationData);
    logger.info(
      `Added new organization with data: ${JSON.stringify(organizationData)}`
    );
    await auditTrail.auditlogs("Organization", "add", req);
    return res.json({
      message: "The organization has been saved successfully..!",
      organization,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      if (logger.isDebugEnabled) {
        logger.debug(`Duplicate entry for organization: ${error.message}`);
      }
      // Handle duplicate entry error 
      return res
        .status(400)
        .json({ error: "This organization ID already exists" });
    }

    logger.error(`Error adding organization: ${error.message}`, { error });
    res.status(500).json({ error: error.message });
    // return next(error);
  }
};

const edit = async (req, res, next) => {
  try {
    const id = req.params.id;
    const organizationData = req.body;
    const auditTrailEntry = await auditTrail.auditlogs(
      "Organization",
      "edit",
      req
    );

    const errors = validateOrganizationData(organizationData);

    // If there are errors, respond with them
    if (errors.length > 0) {
      if (logger.isDebugEnabled) {
        logger.debug(`Validation errors: ${JSON.stringify(errors)}`);
      }
      return res.status(400).json({ message: "Validation errors", errors });
    }

    const organization = await organizationService.edit(id, organizationData);
    logger.info(
      `Edited organization with id: ${id}, data: ${JSON.stringify(
        organizationData
      )}`
    );
    await auditTrail.insertAuditTrail(auditTrailEntry);
    return res.json({
      message: "The organization has been saved successfully..!",
      organization,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.warn(
        `Failed to edit organization due to duplicate entry: ${JSON.stringify(
          organizationData
        )}`
      );
      return res
        .status(400)
        .json({ error: "This organization ID already exists" });
    }

    logger.error(
      `Error editing organization with id: ${id}: ${error.message}`,
      { error }
    );
    res.status(500).json({ error: error.message });
    // next(error);
  }
};

const deleteOrganization = async (req, res, next) => {
  try {
    const organizationId = req.params.id;
    const audittrailEntry = await auditTrail.auditlogs(
      "Organization",
      "delete",
      req
    );
    const result = await organizationService.delete(organizationId);

    if (result) {
      await auditTrail.insertAuditTrail(audittrailEntry);
      res.json({ message: "The organization has been deleted successfully." });
      logger.info(`Deleted organization with id: ${organizationId}`);
    } else {
      logger.warn(
        `Failed to delete organization with id: ${organizationId} - organization not found`
      );
      res.status(404).json({ error: "Organization not found." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addUsers = async (req, res, next) => {
  try {
    const id = req.params.id;
    const users = req.body;

    const organization = await organizationService.addUsers(id, users);
    logger.info(`Users added successfully to organization ID: ${id}`);
    res.json({
      message: "The organization has been saved successfully..!",
      organization,
    });
  } catch (error) {
    logger.error(
      `Error adding users to organization ID: ${id} - ${error.message}`
    );

    if (error.message.includes("Duplicate entry")) {
      return res
        .status(400)
        .json({ error: "This organization ID already exists" });
    }

    res.status(500).json({ error: error.message });
  }
};

const getOrgTypes = async (req, res, next) => {
  try {
    const orgTypes = await organizationService.getOrgTypes();
    res.json({ orgTypes });
  } catch (error) {
    logger.error(`Error retrieving organization Types - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const validateOrganizationData = (organizationData) => {
  let errors = [];
  if (
    !organizationData.organizationId ||
    organizationData.organizationId.trim() === ""
  ) {
    errors.push("Organization ID is required");
  }

  if (!organizationData.name || organizationData.name.trim() === "") {
    errors.push("Name is required");
  }

  if (
    !organizationData.organizationType ||
    organizationData.organizationType.trim() === ""
  ) {
    errors.push("Organization Type is required");
  }

  if (
    !organizationData.securityLevel ||
    organizationData.securityLevel.trim() === ""
  ) {
    errors.push("Security Level is required");
  }
  return errors;
};


module.exports = {
  verifyid,
  organizationlist,
  getOrganization,
  add,
  edit,
  deleteOrganization,
  addUsers,
  getOrgTypes,
};
