const express = require('express');
const router = express.Router();
const AuditTrailController = require('../../controllers/audit-trail.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');

router.get('/list', checkPermission('audit_trails', 'readonly'), AuditTrailController.auditTrailList);

router.get(
  "/fetchAuditOnFilter/:entityType/:entityId",
  checkPermission("change_history_get", "readonly"),
  AuditTrailController.fetchAuditOnFilter
);

router.get(
  "/fetchChangeAtOnFilter/:entityType/:entityId",
  checkPermission("change_history_get", "readonly"),
  AuditTrailController.fetchChangeAtOnFilter
);

router.get(
  "/fetchChangeHistoryOnId/:id",
  checkPermission("change_history_get", "readonly"),
  AuditTrailController.fetchChangeHistoryById
);


module.exports = router;




