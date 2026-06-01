const auditTrail = require("../middlewares/auditlogs");
const labelService = require("../services/label");
const logger = require("../util/logger");

const list = async (req, res, next) => {

    try {
        const { page, pagesize, totalcount } = req.query;

        const filter = {
            page: (+page) + 1 || 1,
            pagesize: (+pagesize) || 10,
            totalcount: totalcount || -1,
            nolimit: true
        };

        if (page && pagesize && pagesize > 0) {
            filter.nolimit = false;
        }
        const allLabelList = await labelService.getAllLabels(filter);
        logger.info(
            `Label list has been fetched successfully.)}.`
          );
        res.json({ allLabelList });

    } catch (error) {
        // Handle any errors that occur
        logger.error(
            `Error while fetching Label access requests list: ${error.message}`
          );
        next(error);
    }
}

const getLabelByTherapyId = async (req, res, next) => {
    const therapyId = req.params.id;
    try {     
        const language = req.query.language;
        const labels = await labelService.getLabelsByTherapyId(therapyId, language);
        logger.info(
            `Label has been fetched successfully for therapy ID:${therapyId})}.`
          );
        res.status(200).json({ labels });
    }
    catch (error) {
        logger.error(
            `Error while fetching Label access requests for therapy ID ${therapyId}. details: ${error.message}`
          );
        res.status(500).json({ error: error.message });
    }

}

const add = async (req, res, next) => {
    try {
        const labelData = req.body;
        const label = await labelService.add(labelData);
        await auditTrail.auditlogs('Label', 'add', req)
        logger.info(
            `The label has been saved successfully..! : ${label})}.`
          );
        res.json({ message: 'The label has been saved successfully..!', label });
    }
    catch (error) {

        if (error.message.includes('Duplicate entry')) {
            logger.error(
                `This order ID already exists`
              );
            return res.status(400).json({ error: 'This order ID already exists' });
        }
        logger.error(
            `An error occurred while saving the Label: ${error.message}`
          );
        res.status(500).json({ error: error.message });
    }
};
const edit = async (req, res, next) => {
    try {

        const id = req.params.id;
        const labelData = req.body;
        const auditTrailEntry = await auditTrail.auditlogs('Label', 'edit', req);

        const label = await labelService.edit(id, labelData);
        await auditTrail.insertAuditTrail(auditTrailEntry);
        logger.info(
            `The label has been updated successfully..! : ${label})}.`
          );
        res.json({ message: 'The label has been saved successfulabellly..!', label });
    }
    catch (error) {
        if (error.message.includes('Duplicate entry')) {
            logger.error(
                `This label ID already exists details: ${error.message}`
              );
            return res.status(400).json({ error: 'This label ID already exists' });
        }
        logger.error(
            `An error occurred while saving the Label: ${error.message}`
          );
        res.status(500).json({ error: error.message });
    }
};

const deleteLabel = async (req, res, next) => {
    try {
        const auditTrailEntry = await auditTrail.auditlogs('Label', 'delete', req);
        await labelService.deleteLabel(req.params.id);
        await auditTrail.insertAuditTrail(auditTrailEntry);
        logger.info(
            `Label deleted successfully.`
          );
        res.json({ message: 'Label deleted successfully' });
    } catch (error) {
        logger.error(
            `Error deleting Label: ${error.message}`
          );
        res.status(500).json({ error: error.message });
    }
};

module.exports = { list, getLabelByTherapyId, add, edit, deleteLabel };