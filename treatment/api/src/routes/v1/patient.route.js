const express = require('express');
const router = express.Router();
const patientController = require('../../controllers/patient.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../..//middlewares/auditlogs');

router.get('/list', checkPermission('tt_onboard', 'readonly'), patientController.patientlist);
router.get('/:id', checkPermission('tt_onboard', 'readonly'), patientController.getPatient);
router.get('/verifyid/:id', checkPermission('tt_onboard', 'readonly'), patientController.verifyid);
// router.post('/add', checkPermission('tt_onboard', 'full'), auditlogs('Patient', 'add'), patientController.add);
router.post('/add', checkPermission('tt_onboard', 'full'),  patientController.add);
router.get(
  "/getTreatmentForPatientSubject/:id",
  checkPermission("tt_onboard", "readonly"),
  patientController.getTreatmentForPatientSubject
);



module.exports = router;