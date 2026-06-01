const { log } = require('console');
const roleService = require('../services/roles');
const catchAsync = require('../util/catchAsync');
const jwt = require('jsonwebtoken');
const auditTrail = require('../middlewares/auditlogs');
const logger = require("../util/logger");

const verifyid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = await roleService.getRole(id);
    if (role && role.length > 0) {
      logger.info(`Duplicate key check: Role ID ${id} exists.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key check: Role ID ${id} .`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(`Error checking role ID: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const roles = async (req, res, next) => {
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

    const roles = await roleService.getAllRoles(filter);
    logger.info(`Role list has been fetched successfully.`);
    res.json({ roles });
  } catch (error) {
    // Handle any errors that occur
    // next(error);
    logger.error(`Error while fetching roles: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const Addrole = catchAsync(async (req, res, next) => {
  try {
    const RolesData = req.body;
    const errors = [];

    if (!RolesData.roleId || RolesData.roleId.trim() === "") {
      errors.push("Role ID is required");
    }

    if (!RolesData.description || RolesData.description.trim() === "") {
      errors.push("Description is required");
    }

    if (!Array.isArray(RolesData.permission)) {
      errors.push("Permission must be an array");
    } else if (RolesData.permission.length === 0) {
      errors.push("Permission array cannot be empty");
    }

    if (errors.length > 0) {
      logger.error(`Validation errors, Error: ${errors}`);
      return res.status(400).json({ message: "Validation errors", errors });
    }

    const roles = await roleService.AddRoles(RolesData);
    await auditTrail.auditlogs("Role", "add", req);
    logger.info(`Role added successfully: ${roles}`);
    res.json({ message: "Role added successfully", roles });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`Role already exists, Error : ${error.message}`);
      res.status(400).json({ error: "Role already exists" });
    } else {
      console.error(error);
      logger.error(`Error while adding role, Error : ${error.message}`);
      res.status(500).json({ error: error.message });
    }
  }
});

const GetRoleById = catchAsync(async (req, res, next) => {
  try {
    const role = await roleService.GetRoleByRoleId(req.params.roleId);
    logger.info(`Role retrieved successfully: ${role}`);
    res.json({ message: "Role retrieved successfully", role });
  } catch (error) {
    if (error.message.includes("No role found")) {
      logger.error(`Role not found, Error : ${error.message}`);
      res.status(404).json({ error: "Role not found" });
    } else {
      console.error(error);
      logger.error(`Error while getting role, Error : ${error.message}`);
      res.status(500).json({ error: error.message });
    }
  }
});

const EditRole = catchAsync(async (req, res, next) => {
  try {
    const roleid = req.params.roleId;
    const RolesData = req.body;
    const errors = [];
    const auditTrailEntry = await auditTrail.auditlogs("Role", "edit", req);

    if (!RolesData.roleId || RolesData.roleId.trim() === "") {
      errors.push("Role ID is required");
    }

    if (!RolesData.description || RolesData.description.trim() === "") {
      errors.push("Description is required");
    }

    if (!Array.isArray(RolesData.permissions)) {
      errors.push("Permission must be an array");
    } else if (RolesData.permissions.length === 0) {
      errors.push("Permission array cannot be empty");
    }

    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation errors", errors });
    }
    const updatedRole = await roleService.EditRole(roleid, RolesData);
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`Role updated successfully: ${updatedRole}`);
    res.json({ message: "Role updated successfully", updatedRole });
  } catch (error) {
    logger.error(`Error while updating role, Error : ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

const DeleteRole = catchAsync(async (req, res, next) => {
  try {
    const auditTrailEntry = await auditTrail.auditlogs("Role", "delete", req);
    await roleService.deleteRole(req.params.id);
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`Role deleted successfully`);
    res.json({ message: "Role deleted successfully" });
  } catch (error) {
    logger.error(`Error while deleting role, Error : ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});




module.exports = { verifyid, roles, Addrole, GetRoleById, EditRole, DeleteRole };