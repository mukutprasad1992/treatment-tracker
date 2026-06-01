const express = require('express');
const router = express.Router();
const SiteController = require('../../controllers/site.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../../middlewares/auditlogs');


router.get('/list', checkPermission('th_sites', 'readonly'), SiteController.sitelist);
router.get('/:id', checkPermission('th_sites', 'readonly'), SiteController.getSitesByTherapy);
router.get('/siteId/:id', checkPermission('th_sites', 'readonly'), SiteController.getSitesBySiteId);
router.get('/org/:id', checkPermission('th_sites', 'readonly'), SiteController.getSitesByOrgId);
router.get('/verifyid/:id', checkPermission('th_sites', 'readonly'), SiteController.verifyid);
// router.post('/add/:id', checkPermission('th_sites', 'full'), auditlogs('Site', 'add'), SiteController.addsites);
// router.post('/addsitewithorgid', auditlogs('OrgSite', 'add'), SiteController.addsitewithorgid);
// router.put('/edit/:id', auditlogs('OrgSite', 'edit'), SiteController.editSite);
router.post('/add/:id', checkPermission('th_sites', 'full'), SiteController.addsites);
router.post('/addsitewithorgid', SiteController.addsitewithorgid);
router.put('/edit/:id', SiteController.editSite);
router.delete('/:id', SiteController.deleteSite)

module.exports = router;