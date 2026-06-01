const express = require("express");
const router = express.Router();
const OrderController = require("../../controllers/order.controller");
const {checkPermission, checkMultiplePermission} = require("../..//middlewares/checkPermission");
const auditlogs = require("../../middlewares/auditlogs");

router.get(
  "/list",
  checkPermission("treatments", "readonly"),
  OrderController.orderlist
);
// router.post(
//   "/add",
//   checkPermission("treatments", "full"),
//   auditlogs("Order", "add"),
//   OrderController.add
// );

router.post("/add", checkPermission("treatments", "full"), OrderController.add);

// router.post(
//   "/getCoiListOfTreatment",
//   checkPermission("treatments", "full"),
//   OrderController.getCoiListofTreatment
// );

router.get(
  "/getCoiNumberList/:therapyId",
  checkPermission("treatments", "full"),
  OrderController.getCoiListOfTreatment
);

router.post(
  "/coiReport",
  checkPermission("treatments", "full"),
  OrderController.coiReport
);


router.get(
  "/:id",
  checkPermission("treatments", "readonly"),
  OrderController.getOrder
);
router.get(
  "/treatment/:id",
  checkPermission("treatments", "readonly"),
  OrderController.getOrderByTreatmentId
);
router.get(
  "/treatment/order/:id",
  checkPermission("tt_order_drug", "readonly"),
  OrderController.getOrderAndTreatmentByOrderId
);
// router.put(
//   "/edit/:id",
//   checkPermission("treatments", "full"),
//   auditlogs("Order", "edit"),
//   OrderController.edit
// );
router.put(
  "/edit/:id",
  checkPermission("treatments", "full"),
  OrderController.edit
);
// router.put(
//   "/infusion/:id",
//   checkPermission("treatments", "full"),
//   auditlogs("Order", "edit"),
//   OrderController.updateInfuisondate
// );
router.put(
  "/infusion/:id",
  checkPermission("treatments", "full"),
  OrderController.updateInfuisondate
);
router.get(
  "/verifyid/:id",
  checkPermission("treatments", "readonly"),
  OrderController.verifyid
);
router.get(
  "/verifyBatchid/:id",
  checkPermission("treatments", "readonly"),
  OrderController.verifyBatchid
);
// router.put(
//   "/submitOrder",
//   checkPermission("tt_order_drug", "full"),
//   auditlogs("OrderApproval", "add"),
//   OrderController.submitOrder
// );
router.put(
  "/submitOrder",
  checkPermission("tt_order_drug", "full"),
  OrderController.submitOrder
);
router.post(
  "/bookShipment",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.bookShipment
);
router.get(
  "/verifyShipmentid/:id",
  checkPermission("tt_book_shipment_p", "readonly"),
  OrderController.verifyShipmentId
);
router.get(
  "/shipment/:id",
  checkPermission("tt_book_shipment_p", "readonly"),
  OrderController.shipmentByOrderId
);
router.get(
  "/bookshipmentInfo/:id",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.getbookshipmentinfo
);
// router.post(
//   "/addbooksampleshipment",
//   checkPermission("tt_book_shipment_p", "full"),
//   auditlogs("BookShipment", "edit"),
//   OrderController.addbooksampleshipment
// );
// router.put(
//   "/collectsample/:id",
//   checkPermission("tt_book_shipment_p", "full"),
//   auditlogs("CollectSample", "edit"),
//   OrderController.addcollectsample
// );
router.post(
  "/addbooksampleshipment",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.addbooksampleshipment
);
router.post(
  "/addBookProductShipment",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.addBookProductShipment
);
router.post(
  "/bookSampleShipmentForBlueSquad",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.bookSampleShipmentForBlueSquad
);
router.put(
  "/collectsample/:id",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.addcollectsample
);
router.get(
  "/getcollectsample/:id",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.getcollectsample
);

// router.put(
//   "/manufactureDrug/:id",
//   checkPermission("treatments", "full"),
//   auditlogs("ManufactureDrug", "edit"),
//   OrderController.addManufactureDrug
// );
router.put(
  "/manufactureDrug/:id/:productId",
  checkPermission("treatments", "full"),
  OrderController.addManufactureDrug
);
router.get(
  "/getbookshipmentdetails/:id/:therapyId",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.getbookshipmentdetails
);

// router.put(
//   "/sample/:id",
//   checkPermission("treatments", "full"),
//   auditlogs("Sample", "edit"),
//   OrderController.updateShipmentBySampleId
// );
// router.put(
//   "/product/:id",
//   checkPermission("treatments", "full"),
//   auditlogs("BookShipment", "edit"),
//   OrderController.updateShipmentByProductId
// );
router.put(
  "/sample/:id",
  checkPermission("treatments", "full"),
  OrderController.updateShipmentBySampleId
);
router.put(
  "/product/:id",
  checkPermission("treatments", "full"),
  OrderController.updateShipmentByProductId
);

router.put(
  "/sampleId/:id",
  checkPermission("treatments", "full"),
  OrderController.updateShipmentBySample
);
router.put(
  "/productId/:id",
  checkPermission("treatments", "full"),
  OrderController.updateShipmentByProduct
);
router.put(
  "/withdraw/:treatmentId/:id",
  checkPermission("treatments", "full"),
  OrderController.withdrawOrder
);
router.put(
  "/updateStatus/:treatmentId/:id",
  checkPermission("treatments", "full"),
  OrderController.updateOrderStatus
);
router.get(
  "/getbookshipmentProddetails/:id/:therapyId",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.getbookshipmentProddetails
);
router.get(
  "/getTreatmentOrderWorkStatusDetails/:treatmentId/:orderId",
  checkPermission("tt_book_shipment_p", "full"),
  OrderController.getTreatmentOrderWorkStatusDetails
);
router.get(
  "/drug/product/list",
//  checkPermission("drugProducts", "full"),
  checkMultiplePermission([{'resourceId': 'drugProducts', 'action': 'readonly'}, {'resourceId': 'product_orders', 'action': 'readonly'}]),
  OrderController.getDrugProductList
);
router.put(
  "/drug/product/:id",
//  checkPermission("drugProducts", "full"),
  checkMultiplePermission([{'resourceId': 'drugProducts', 'action': 'readonly'}, {'resourceId': 'product_orders', 'action': 'readonly'}]),
  OrderController.updateByDrugProductId
);

router.get(
  "/drug/product/:id",
//  checkPermission("drugProducts", "full"),
  checkMultiplePermission([{'resourceId': 'drugProducts', 'action': 'readonly'}, {'resourceId': 'product_orders', 'action': 'readonly'}]),
  OrderController.getDrugProductById
);

module.exports = router;
