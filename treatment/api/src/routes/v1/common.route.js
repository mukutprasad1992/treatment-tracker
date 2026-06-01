const express = require('express');
const router = express.Router();
const CommonController = require('../../controllers/common.controller');

router.get('/countrylist', CommonController.countriesList);
router.get('/fieldNamelist', CommonController.FieldNameList);

module.exports = router;
