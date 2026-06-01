const express = require('express');
const router = express.Router();
const ResourceController = require('../../controllers/resource.controller');


router.get('/getresourcelist', ResourceController.resourcelist);

module.exports = router;