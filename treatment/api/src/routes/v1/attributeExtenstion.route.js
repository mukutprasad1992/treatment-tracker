const express = require("express");
const router = express.Router();
const {checkPermission} = require("../..//middlewares/checkPermission");
const auditlogs = require("../../middlewares/auditlogs");
const attributeExtenstionController = require("../../controllers/attributeExtenstion.controller");

router.post(
  "/addAttributeExtenstion",
  attributeExtenstionController.addAttributeExtenstion
);

router.get(
  "/getAttributeExtenstionById/:id",
  attributeExtenstionController.getAttributeExtenstionById
);

router.get(
  "/getAttributeExtenstion/:therapyId",
  attributeExtenstionController.getAttributeExtenstion
);

router.put(
  "/updateAttributeExtenstion/:id",
  attributeExtenstionController.updateAttributeExtenstion
);

router.delete(
  "/deleteAttributeExtenstionById/:id",
  attributeExtenstionController.deleteAttributeExtenstionById
);

module.exports = router;
