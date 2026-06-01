const express = require('express');
const router = express.Router();
const ComentController = require('../../controllers/comment.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../..//middlewares/auditlogs');


router.get('/list', checkPermission('worklist', 'readonly'), ComentController.commentlist);
router.get('/:id', checkPermission('worklist', 'readonly'), ComentController.getComment);
// router.post('/add', checkPermission('worklist', 'full'), auditlogs('Comment', 'add'), ComentController.add);
router.post('/add', checkPermission('worklist', 'full'), ComentController.add);

module.exports = router;