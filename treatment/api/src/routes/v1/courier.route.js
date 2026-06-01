const express = require('express');
const router = express.Router();
const CourierController = require('../../controllers/courier.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../../middlewares/auditlogs');

router.get('/list', checkPermission('courier_list', 'readonly') || checkPermission('th_couriers', 'readonly'), CourierController.courierList);
// router.post('/add', checkPermission('th_couriers', 'readonly'), auditlogs('Courier', 'add'), CourierController.add);
// router.delete('/:id', checkPermission('th_couriers', 'readonly'), auditlogs('Courier','delete'),CourierController.deleteCourier);
// router.put('/edit/:id', checkPermission('th_couriers', 'readonly'),auditlogs('Courier', 'edit'), CourierController.edit);
router.post('/add', checkPermission('th_couriers', 'readonly'), CourierController.add);
router.delete('/:id', checkPermission('th_couriers', 'readonly'), CourierController.deleteCourier);
router.put('/edit/:id', checkPermission('th_couriers', 'readonly'), CourierController.edit);
router.get(
  "/verifyid/:id",
  checkPermission("th_couriers", "readonly"),
  CourierController.verifyid
);
module.exports = router;