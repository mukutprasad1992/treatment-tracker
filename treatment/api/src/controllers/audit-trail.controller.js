const e = require('express');
const AuditTrailService = require('../services/audit-trail');
const jwt = require('jsonwebtoken');
const logger = require("../util/logger");

const fetchAuditOnFilter = async (req, res, next) => {
  try {
    const { entityType, entityId, entitySubType, entitySubId, changeOn } = {
      ...req.params,
      ...req.query,
    };

    const prepareFilter = {
      entityType,
      entityId,
      entitySubType: entitySubType || "",
      entitySubId: entitySubId || "",
      changeOn: changeOn || "",
    };
    const auditRecord = await AuditTrailService.getAuditRecord(prepareFilter);
    logger.info(`The audit  has been fetched successfully .`);
    res.status(200).json({ message: "", auditRecord });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the audit records Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const fetchChangeAtOnFilter = async (req, res, next) => {
  try {
    const { entityType, entityId, entitySubType, entitySubId, changeOn } = {
      ...req.params,
      ...req.query,
    };

    const prepareFilter = {
      entityType,
      entityId,
      entitySubType: entitySubType || "",
      entitySubId: entitySubId || "",
      changeOn: changeOn || "",
    };
    const auditRecord = await AuditTrailService.getAuditChangedAt(
      prepareFilter
    );
    logger.info(`The audit has been fetched successfully .`);
    res.status(200).json({ message: "", auditRecord });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the audit record Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const fetchChangeHistoryById = async (req, res, next) => {
  try {
    const id = req.params.id;

    const auditRecord = await AuditTrailService.getAuditDetailsById(id);
    logger.info(
      `Change history for ID ${req.params.id} has been fetched successfully.`
    );
    res
      .status(200)
      .json({ message: "Change history fetch successfully", auditRecord });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the Change history for the specified ID: ${req.params.id}. Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const auditTrailList = async (req, res, next) => {
  try {
    const { page, pagesize, totalcount } = req.query;

    const filter = {
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
    };
    const searchFilter = parseFilter(req.query.filter);

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }
    const auditlist = await AuditTrailService.getAllAuditList(
      filter,
      searchFilter
    );
    logger.info(`The Change history list has been fetched successfully .`);
    res.status(200).json({ auditlist });
  } catch (error) {
    logger.error(
      `An error occurred while retrieving the Change history Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

function parseFilter(filter) {
  if (filter === "()") {
    return null;
  }
  try {
    const filterObj = {};
    const filterString = filter.replace(/[()]/g, "").trim();
    const parts = filterString.split(/\s+/);
    const [field, operator, value] = parts;
    filterObj.field = field;
    filterObj.operator = operator;
    filterObj.value = value;
    return filterObj;
  } catch (error) {
    return null;
  }
}

module.exports = {
  auditTrailList,
  fetchAuditOnFilter,
  fetchChangeAtOnFilter,
  fetchChangeHistoryById,
};