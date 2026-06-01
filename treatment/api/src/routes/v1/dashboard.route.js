const express = require("express");
const router = express.Router();
const dashboardController = require("../../controllers/dashboardController");
const {checkPermission} = require("../../middlewares/checkPermission");

router.get(
  "/getJourneyStatistics/:therapyId",
  checkPermission("dashboard_get", "readonly"),
  dashboardController.getJourneyStatistics
);

router.get(
  "/getOnboardCount/:therapyId",
  checkPermission("dashboard_get", "readonly"),
  dashboardController.getOnboardCount
);

router.get(
  "/getCompletedCount/:therapyId",
  checkPermission("dashboard_get", "readonly"),
  dashboardController.getCompletedCount
);

module.exports = router;
