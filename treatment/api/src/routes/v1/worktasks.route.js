const express = require('express');
const router = express.Router();
const worktasksController = require('../../controllers/worktasks.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../..//middlewares/auditlogs');


router.get('/', checkPermission('worklist', 'readonly'), worktasksController.getByUser);
// router.put('/status/:id', checkPermission('worklist', 'full'), auditlogs('WorkTask', 'add'), worktasksController.saveStatus);
router.put('/status/:id', checkPermission('worklist', 'full'),  worktasksController.saveStatus);
router.get('/:id', checkPermission('worklist', 'readonly'), worktasksController.getWorktask);


module.exports = router;
