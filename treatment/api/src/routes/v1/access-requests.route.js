const express = require('express');
const router = express.Router();
const AccessRequestsController = require('../../controllers/access-requests.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../../middlewares/auditlogs');

// router.post('/', checkPermission('therapy_access_request', 'full'), auditlogs('therapy_access_request','add'), AccessRequestsController.save);
router.post('/', checkPermission('therapy_access_request', 'full'), AccessRequestsController.save);
router.get('/', AccessRequestsController.list);
router.get('/:id', checkPermission('therapy_access_request', 'readonly'), AccessRequestsController.getByUser);
router.delete('/deleteaccess/:id/:userid', checkPermission('therapy_access_request', 'full'), AccessRequestsController.deleteAccess);
router.post('/revokeTherapy', checkPermission('therapy_access_request', 'full'), AccessRequestsController.revokeTherapy);

module.exports = router;
