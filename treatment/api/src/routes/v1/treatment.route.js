const express = require('express');
const router = express.Router();
const TreatmentController = require('../../controllers/treatment.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../..//middlewares/auditlogs');

router.get('/list', checkPermission('treatments', 'readonly'), TreatmentController.treatmentList);
// router.post('/add', checkPermission('treatments', 'full'), auditlogs('Treatment', 'add'), TreatmentController.add);
router.post('/add', checkPermission('treatments', 'full'), TreatmentController.add);
router.get('/verifyid/:id', checkPermission('treatments', 'readonly'), TreatmentController.verifyid);
router.get('/:id', checkPermission('treatments', 'readonly'), TreatmentController.gettreatment);
router.put(
  "/comment/update/:id",
  checkPermission("treatments", "readonly"),
  TreatmentController.updateComment
);
router.put(
  "/updateStatus/:id",
  checkPermission("treatments", "readonly"),
  TreatmentController.updateTreatmentStatus
);
router.get(
  "/shipment/list",
  checkPermission("tt_book_shipment_p", "full"),
  TreatmentController.getAllShipment
);

module.exports = router;