const express = require('express');
const router = express.Router();
const LabelController = require('../../controllers/label.controller');
const auditlogs = require('../../middlewares/auditlogs');




router.get('/list', LabelController.list)
router.get('/therapy/:id', LabelController.getLabelByTherapyId);
// router.post('/add', auditlogs('Label', 'add'), LabelController.add);
// router.put('/edit/:id', auditlogs('Label', 'edit'), LabelController.edit);
// router.delete('/:id', auditlogs('Label', 'delete'), LabelController.deleteLabel);
router.post('/add', LabelController.add);
router.put('/edit/:id', LabelController.edit);
router.delete('/:id', LabelController.deleteLabel);

module.exports = router;