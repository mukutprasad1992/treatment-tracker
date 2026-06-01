const auditTrail = require('../middlewares/auditlogs');
const commentsService = require('../services/comments');
const TreatmentService = require("../services/treatment");
const logger = require("../util/logger");

const commentlist = async (req, res, next) => {
  try {
    const { page, pagesize, totalcount } = req.query;

    const filter = {
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
    };

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }
    const commentlist = await commentsService.getAllComments(filter);
    logger.info(`The comment list has been fetched successfully .`);
    res.json({ commentlist });
  } catch (error) {
    // Handle any errors that occur
    logger.error(`Error while fetching comment list Details: ${error.message}`);
    res.status(500).json({ error: error.message });
    // next(error);
  }
};
const getComment = async (req, res, next) => {
  try {
    const workId = req.params.id;
    const comment = await commentsService.getComment(workId);
    logger.info(
      `The comments for workID ${req.params.id} have been fetched successfully.`
    );
    res.status(200).json({ comment });
  } catch (error) {
    logger.error(
      `Error while fetching comments for workID: ${req.params.id}. Details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};
const add = async (req, res, next) => {
  try {
    const commentData = req.body;

    let getOriginalOrderDetails = await auditTrail.getOrderDetailOnReview(
      req.query.orderId || req.body.orderId
    );

    const comment = await commentsService.add(commentData);

    await TreatmentService.updateTreatmentStatus(
      commentData.treatmentId,
      commentData.status
    );

    let originalDetails = getOriginalOrderDetails.length
      ? getOriginalOrderDetails[0]
      : null;

    let tempOriginalDetails = {};
    let tempRequestBody = {};
    let currentStatus = req.body.status;

    for (let key in req.body) {
      if (req.body.hasOwnProperty(key)) {
        // Use JSON.stringify for deep comparison of objects
        if (
          (req.body[key] || originalDetails[key]) &&
          JSON.stringify(req.body[key]) !== JSON.stringify(originalDetails[key])
        ) {
          tempOriginalDetails[key] = originalDetails[key]
            ? originalDetails[key]
            : null;
          tempRequestBody[key] = req.body[key] ? req.body[key] : null;
        }
      }
    }

    if (
      Object.keys(tempRequestBody).length &&
      Object.keys(tempOriginalDetails).length
    ) {
      originalDetails = { ...tempOriginalDetails };

      req.body = {
        treatmentId: req.body.treatmentId,
        orderId: req.body.orderId,
        currentStatus,
        ...tempRequestBody,
      };
    }
    await auditTrail.changeHistoryLogs("Order", "edit", req, originalDetails);
    logger.info(`The comment has been saved successfully`);
    res.json({
      message: "The comment has been saved successfully..!",
      comment,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This comment ID already exists Details: ${error.message}`);
      return res.status(400).json({ error: "This comment ID already exists" });
    }
    logger.error(`Error while fetching comments Details: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {commentlist,add,getComment}