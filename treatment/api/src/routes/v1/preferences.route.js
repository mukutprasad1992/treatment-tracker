const express = require('express');
const router = express.Router();
const preferencesController = require('../../controllers/preferences.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');

router.get('/', preferencesController._default);
router.get('/:id', preferencesController.getByUser);
router.post('/:id', preferencesController.save);

module.exports = router;
