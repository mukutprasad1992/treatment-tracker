const express = require('express');
const router = express.Router();
const notificationController = require('../../controllers/notification.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');


router.get('/', notificationController.getByUser);
router.post('/markasread',notificationController.markAsRead)


module.exports = router;
