const auditTrail = require('../middlewares/auditlogs');
const TherapyService = require('../services/therapy');
const catchAsync = require('../util/catchAsync');
const logger = require("../util/logger");


const therapylist = catchAsync(async (req, res, next) => {

    const { page, pagesize, totalcount, organizationid } = req.query;
    const loginUser = req.user;
    const filter = {
        organizationid: organizationid,
        page: (+page) + 1 || 1,
        pagesize: (+pagesize) || 10,
        totalcount: totalcount || -1,
        nolimit: true,
        loginUser: loginUser
    };

    if (page && pagesize && pagesize > 0) {
        filter.nolimit = false;
    }

    const therapylist = await TherapyService.getAlltherapy(filter);

    if (organizationid) {
        logger.info(`Fetched therapy list for organization ID: ${organizationid} by user: ${loginUser.userId}`);
    } else {
        logger.info(`Fetched therapy list for user: ${loginUser.userId} without specific organization ID`);
    }
    res.json({ therapylist });
});

const entityAttributeList = async (req, res, next) => {

    try {
        const entityAttribute = await TherapyService.entityAttributeList();
        res.json({ entityAttribute });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getTherapy = async (req, res, next) => {
    try {
        const loginUser = req.user;
        const therapyId = req.params.id;
        const therapy = await TherapyService.getTherapy(therapyId, loginUser);

        logger.info(`Fetched therapy details for therapy ID: ${therapyId} by user: ${loginUser.userId}`);
        res.status(200).json({ therapy });
    }
    catch (error) {
        logger.error(`Error retrieving therapy ID: ${req.params.id} by user: ${loginUser.userId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const add = async (req, res, next) => {
    try {
        const therapyData = req.body;
        const therapy = await TherapyService.add(therapyData);
        logger.info(`Added new therapy with ID: ${therapyData.therapyId}`);
        await auditTrail.auditlogs('Therapy', 'add', req);
        res.json({ message: 'The therapy has been saved successfully..!', therapy });
    }
    catch (error) {

        logger.error(`Error editing therapy ID: ${error.message}`);

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This therapy ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const edit = async (req, res, next) => {
    try {

        const id = req.params.id;
        const therapyData = req.body;
        const auditTrailEntry = await auditTrail.auditlogs('Therapy', 'edit', req);

        const therapy = await TherapyService.edit(id, therapyData);
        logger.info(`Edited therapy with ID: ${id}`);
        await auditTrail.insertAuditTrail(auditTrailEntry);
        res.json({ message: 'The therapy has been saved successfully..!', therapy });
    }
    catch (error) {
        logger.error(`Error editing therapy ID ${id}: ${error.message}`);

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This therapy ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const deleteTherapy = async (req, res, next) => {
    try {
        const therapyId = req.params.id;
        const auditTrailEntry = await auditTrail.auditlogs('Therapy', 'delete', req);
        const result = await TherapyService.delete(therapyId);

        if (result) {
            logger.info(`Deleted therapy with ID: ${therapyId}`);
            await auditTrail.insertAuditTrail(auditTrailEntry);
            res.json({ message: 'The therapy has been deleted successfully.' });
        } else {
            logger.warn(`Attempted to delete therapy with ID: ${therapyId} - therapy not found`)
            res.status(404).json({ error: 'therapy not found.' });
        }
    } catch (error) {
        logger.error(`Error deleting therapy ID ${therapyId}: ${error.message}`)
        res.status(500).json({ error: error.message });
    }
};

const verifyid = async (req, res, next) => {
    try {
        const { id } = req.params;
        const loginUser = req.user;
        const therapy = await TherapyService.getTherapy(id, loginUser, true);
        if (therapy && therapy.length > 0) {
            logger.info(`Duplicate key found for therapy ID: ${id} by user: ${loginUser.userId}`);
            res.status(200).json({ message: 'Duplicate key', isDuplicate: true });
        } else {
            logger.info(`Unique key confirmed for therapy ID: ${id} by user: ${loginUser.userId}`);
            res.status(200).json({ message: 'Unique key', isDuplicate: false });
        }
    } catch (error) {
        logger.error(`Error verifying therapy ID: ${id} by user: ${loginUser.userId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const getmanufacturerList = async (req, res, next) => {

    try {
        const therapyId = req.params.id;
        const manufacturerList = await TherapyService.manufacturerList(therapyId);
        logger.info(`Fetched manufacturer list for therapy ID: ${therapyId}`);
        res.status(200).json({ manufacturerList });
    }
    catch (error) {
        logger.error(`Error fetching manufacturer list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const getLabsList = async (req, res, next) => {

    try {
        const therapyId = req.params.id;
        const labsList = await TherapyService.labsList(therapyId);
        logger.info(`Fetched Labs list for therapy ID: ${therapyId}`);
        res.status(200).json({ labsList });
    }
    catch (error) {
        logger.error(`Error fetching Labs list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};


const getHCPList = async (req, res, next) => {

    try {
        const therapyId = req.params.id;
        const loginUser = req.user;
        const HCPList = await TherapyService.HCPList(therapyId, loginUser);
        logger.info(`Fetched HCP list for therapy ID: ${therapyId}`);
        res.status(200).json({ HCPList });
    }
    catch (error) {
        logger.error(`Error fetching HCP list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const productlist = async (req, res, next) => {
    try {

        const { therapyId } = req.query;

        const filter = {
            therapyId: therapyId,
        };

        const Productlist = await TherapyService.getProductList(filter);
        logger.info(`Fetched manufacturer list for therapy ID: ${therapyId}`);
        res.status(200).json({ Productlist });
    } catch (error) {
        logger.error(`Error fetching product list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const labslist = async (req, res, next) => {
    try {
        const { therapyId } = req.query;
        const filter = {
            therapyId: therapyId,
        };
        const labslist = await TherapyService.getLabsList(filter);
        logger.info(`Fetched Labs list for therapy ID: ${therapyId}`);
        res.status(200).json({ labslist });
    } catch (error) {
        logger.error(`Error fetching Labs list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const hcpList = async (req, res, next) => {
    try {

        const { therapyId } = req.query;

        const filter = {
            therapyId: therapyId,
        };

        const HCPlist = await TherapyService.getHCP(filter);
        logger.info(`Fetched HCP list for therapy ID: ${therapyId}`);
        res.status(200).json({ HCPlist });
    } catch (error) {
        logger.error(`Error fetching HCP list for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const addManufacturerOrg = async (req, res, next) => {
    try {
        const id = req.params.id;
        const manufacturerOrgs = req.body;

        const manufacturerdetails = await TherapyService.addManufacturerOrg(id, manufacturerOrgs);
        logger.info(`Added manufacturer organization for therapy ID: ${id} manufacturerOrgs :${manufacturerOrgs}`);
        await auditTrail.auditlogs('Manufacturer', 'add', req);
        res.json({ message: 'The Org has been saved successfully..!', manufacturerdetails });
    }
    catch (error) {

        logger.error(`Error adding manufacturer organization for therapy ID: ${id} - ${error.message}`);

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This Site ID already exists' });
        }
        res.status(500).json({ error: error.message });
    }
};

const addLabOrg = async (req, res, next) => {
    try {
        const id = req.params.id;
        const labOrgs = req.body;

        const labdetails = await TherapyService.addLabOrg(id, labOrgs);
        logger.info(`Added lb organization for therapy ID: ${id} labOrgs :${labdetails}`);
        await auditTrail.auditlogs('Manufacturer', 'add', req);
        res.json({ message: 'The Org has been saved successfully..!', labdetails });
    }
    catch (error) {

        logger.error(`Error adding LAB organization for therapy ID: ${id} - ${error.message}`);

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This Site ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const addHCPOrg = async (req, res, next) => {
    try {
        const id = req.params.id;
        const HCPOrgs = req.body;

        const HCPDetails = await TherapyService.addHCPOrg(id, HCPOrgs);
        logger.info(`Added HCP organization for therapy ID: ${id} HCPOrgs :${HCPOrgs}`);
        await auditTrail.auditlogs('Manufacturer', 'add', req);
        res.json({ message: 'The Org has been saved successfully..!', HCPDetails });
    }
    catch (error) {

        logger.error(`Error adding HCP organization for therapy ID: ${id} - ${error.message}`);

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This Site ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};
const getalltreatmentstatuses = async (req, res, next) => {
    try {
        const treatmentStatuses = await TherapyService.alltreatmentstatuses();
        res.status(200).json({ treatmentStatuses });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getTreatmentJourneyStep = async (req, res, next) => {
    try {
        const treatmentJourneyStep = await TherapyService.TreatmentJourneyStep();
        res.status(200).json({ treatmentJourneyStep });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updatedTreatmentJourneyStep = async (req, res, next) => {
    try {

        const therapyId = req.params.id;
        const UpdatedtreatmentStatuses = await TherapyService.updatedtreatmentstatuses(therapyId);
        logger.info(`Updated treatment statuses for therapy ID: ${therapyId}`);
        res.status(200).json({ UpdatedtreatmentStatuses });
    }
    catch (error) {
        logger.error(`Error getting treatment statuses for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const getAttributeExtensionByEntityId = async (req, res, next) => {
    try {

        const therapyId = req.params.therapyId;
        const entityType = req.params.entityType;
        const entityId =  req.params.entityId;
        const attributeExtension = await TherapyService.getAttributeExtensionByEntityId(therapyId,entityType,entityId);
        res.status(200).json({ attributeExtension });
    }
    catch (error) {
        logger.error(`Error getting Attribute Extension statuses for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const getAttributeExtension = async (req, res, next) => {
    try {

        const therapyId = req.params.therapyId;
        const entityType = req.params.entityType;
        const attributeExtension = await TherapyService.getAttributeExtension(therapyId,entityType);
        res.status(200).json({ attributeExtension });
    }
    catch (error) {
        logger.error(`Error getting Attribute Extension statuses for therapy ID: ${therapyId} - ${error.message}`);
        res.status(500).json({ error: error.message });
    }
};

const getSamplesList = async (req, res, next) => {
    try {
        const samplesList = await TherapyService.getSamplesList();
        res.status(200).send(samplesList);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const getSampleByTherapyId = async (req, res, next) => {
    try {
        const therapyId = req.params.id;
        const sample = await TherapyService.getSampleByTherapyId(therapyId);
        res.status(200).json({ sample });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getTreatmentJourneyStepList = async (req, res, next) => {
    try {
        const treatmentJourneyStepList = await TherapyService.getTreatmentJourneyStepList();
        res.status(200).send(treatmentJourneyStepList);
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};

const addIntegration = async (req, res, next) => {
    try {
        const integrationData = req.body;
        const loginUser = req.user;
        const data = await TherapyService.addIntegration(integrationData, loginUser.userId);
        req.body.id = data.insertId;
        await auditTrail.auditlogs('Integration', 'add', req);
        res.json({ message: 'The Integration Courier Management details has been saved successfully..!', data });
    }
    catch (error) {

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This courier ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const addAttributeExtension = async (req, res, next) => {
    try {
        const attributeExtensionData = req.body;
        const data = await TherapyService.addAttributeExtension(attributeExtensionData);
        res.json({ message: 'Attribute Extension has been saved successfully..!', data });
    }
    catch (error) {

        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This courier ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const getIntegration = async (req, res, next) => {
    try {
        const therapyId = req.query.therapyId;
        const type = req.query.type;
        const data = await TherapyService.getIntegration(therapyId, type);

        res.json({ courierIntegrationList: data });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateIntegration = async (req, res, next) => {
    try {

        const id = req.params.id;
        const integrationData = req.body;
        const auditTrailEntry = await auditTrail.auditlogs('Integration', 'edit', req);
        const courier = await TherapyService.editIntegration(id, integrationData);
        await auditTrail.insertAuditTrail(auditTrailEntry);
        res.json({ message: 'The Courier has been saved successfully..!', courier });
    }
    catch (error) {
        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This Courier ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const updateAttributeOrdinal = async (req, res, next) => {
    try {

        const attributeDefId = req.params.attributeDefId;
        const move = req.params.move;
        const courier = await TherapyService.updateAttributeOrdinal(attributeDefId, move);
        res.json({ message: 'The Attribute Ordinal has been saved successfully..!', courier });
    }
    catch (error) {
        if (error.message.includes('Duplicate entry')) {
            return res.status(400).json({ error: 'This Courier ID already exists' });
        }

        res.status(500).json({ error: error.message });
    }
};

const deleteIntegration = async (req, res, next) => {
    try {

        const auditTrailEntry = await auditTrail.auditlogs('Integration', 'delete', req);
        const result = await TherapyService.deleteIntegration(req.params.id);
        if (result) {
            logger.info(`Deleted integration with ID: ${req.params.id}`);
            await auditTrail.insertAuditTrail(auditTrailEntry);
            res.json({ message: 'Integration deleted successfully' });
        } else {
            logger.warn(`Attempted to delete integration with ID: ${req.params.id} - integration not found`)
            res.status(404).json({ error: 'integration not found.' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    therapylist,
    getTherapy,
    add,
    edit,
    deleteTherapy,
    verifyid,
    getmanufacturerList,
    productlist,
    addManufacturerOrg,
    getalltreatmentstatuses,
    getTreatmentJourneyStep,
    updatedTreatmentJourneyStep,
    getSamplesList,
    getSampleByTherapyId,
    getTreatmentJourneyStepList,
    getHCPList,
    hcpList,
    addHCPOrg,
    getLabsList,
    labslist,
    addLabOrg,
    addIntegration,
    getIntegration,
    updateIntegration,
    deleteIntegration,updateAttributeOrdinal,
    entityAttributeList,addAttributeExtension,getAttributeExtensionByEntityId,getAttributeExtension
};