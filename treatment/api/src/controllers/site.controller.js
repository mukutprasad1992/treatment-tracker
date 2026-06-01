const auditTrail = require('../middlewares/auditlogs');
const SiteService = require('../services/site');
const logger = require("../util/logger");

const getSitesByTherapy = async (req, res, next) => {
  try {
    const therapyId = req.params.id;
    const sites = await SiteService.getSitesList(therapyId);
    logger.info(`Site details has been fetched successfully.`);
    res.status(200).json({ sites });
  } catch (error) {
    logger.error(`Error while fetching site details: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getSitesBySiteId = async (req, res, next) => {
  try {
    const therapyId = req.params.id;
    const sites = await SiteService.getSitesBySiteId(therapyId);
    logger.info(`Site details has been fetched successfully.`);
    res.status(200).json({ sites });
  } catch (error) {
    logger.error(
      `Error while fetching site details by site id:${req.params.id}, Error: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getSitesByOrgId = async (req, res, next) => {
  try {
    const orgId = req.params.id;
    const sites = await SiteService.getSitesByOrgId(orgId);
    logger.info(`Site details has been fetched successfully.`);
    res.status(200).json({ sites });
  } catch (error) {
    logger.error(
      `Error while fetching site details by Organization id:${req.params.id}, Error: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const sitelist = async (req, res, next) => {
  try {
    const { therapyId } = req.query;

    const filter = {
      therapyId: therapyId,
    };

    const sitelist = await SiteService.getsites(filter);
    logger.info(`Site list has been fetched successfully.`);
    res.status(200).json({ sitelist });
  } catch (error) {
    console.error("Error:", error);
    logger.error(`Error while fetching site list: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const addsites = async (req, res, next) => {
  try {
    const id = req.params.id;
    const sites = req.body;

    const sitesdetails = await SiteService.addSites(id, sites);
    await auditTrail.auditlogs("Site", "add", req);
    logger.info(`The site has been saved successfully.`);
    res.json({
      message: "The site has been saved successfully..!",
      sitesdetails,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Site ID already exists.`);
      return res.status(400).json({ error: "This Site ID already exists" });
    }
    logger.error(`Error while adding site: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const addsitewithorgid = async (req, res, next) => {
  try {
    const {
      siteId,
      siteName,
      street1,
      street2,
      city,
      state,
      country,
      type,
      ownerOrgId,
      description,
      zip,
      contactName,
      contactEmail,
      contactPhone,
    } = req.body;

    const sitesData = {
      siteId,
      siteName,
      street1,
      street2,
      city,
      state,
      country,
      type,
      ownerOrgId,
      description,
      zip,
      contactName,
      contactEmail,
      contactPhone,
    };
    const sitesdetails = await SiteService.addSitesWithOrgId(sitesData);
    await auditTrail.auditlogs("OrgSite", "add", req);
    logger.info(`The site has been saved successfully.`);
    res.json({
      message: "The site has been saved successfully..!",
      sitesdetails,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Site ID already exists: ${error.message}`);
      return res.status(400).json({ error: "This Site ID already exists" });
    }
    logger.error(`Error while adding site: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const editSite = async (req, res, next) => {
  try {
    const siteId = req.params.id;
    const {
      siteName,
      street1,
      street2,
      city,
      state,
      country,
      type,
      description,
      zip,
      contactName,
      contactEmail,
      contactPhone,
    } = req.body;
    const sitesData = {
      siteName,
      street1,
      street2,
      city,
      state,
      country,
      type,
      description,
      zip,
      contactName,
      contactEmail,
      contactPhone,
    };
    const auditTrailEntry = await auditTrail.auditlogs("OrgSite", "edit", req);
    const sitesdetails = await SiteService.editSite(siteId, sitesData);
    await auditTrail.insertAuditTrail(auditTrailEntry);
    logger.info(`The site has been Updated successfully.`);
    res.json({
      message: "The site has been Updated successfully..!",
      sitesdetails,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Site ID already exists: ${error.message}`);
      return res.status(400).json({ error: "This Site ID already exists" });
    }
    logger.error(`Error while adding site: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const verifyid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const site = await SiteService.getSite(id);
    if (site && site.length > 0) {
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(`This Site ID is already exists: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const deleteSite = async (req, res, next) => {
  try {
    const siteId = req.params.id;
    const result = await SiteService.deleteSite(siteId);
    if (result.affectedRows > 0) {
      logger.info(`The Site has been deleted successfully.`);
      res
        .status(200)
        .json({ message: "The Site has been deleted successfully." });
    } else {
      logger.info(`Site not found.`);
      res.status(404).json({ error: "Site not found." });
    }
  } catch (error) {
    logger.error(`Error while deleting the site: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};


module.exports = { getSitesByTherapy, sitelist, addsites, addsitewithorgid,getSitesBySiteId, getSitesByOrgId, verifyid, editSite, deleteSite };