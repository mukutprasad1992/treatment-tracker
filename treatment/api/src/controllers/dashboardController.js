const DashboardService = require("../services/dashboard");
const logger = require("../util/logger");

const getJourneyStatistics = async (req, res, next) => {
  try {
    const { therapyId } = req.params;
    const loginUser = req.user;
    const journeyStatistics = await DashboardService.getJourneyStatistics(
      therapyId,
      loginUser
    );
    logger.info(
      `Fetched journey statistics for therapy ID: ${therapyId} by user: ${loginUser.userId}`
    );
    res.status(200).json({
      message: "The journey data has been fetched successfully.",
      journeyStatistics,
    });
  } catch (error) {
    logger.error(
      `Error retrieving therapy ID: ${req.params.id} by user: ${loginUser.userId} - ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getOnboardCount = async (req, res, next) => {
  try {
    const { therapyId, filterBy } = { ...req.params, ...req.query };
    const loginUser = req.user;
    const onBoardCount = await DashboardService.getOnboardCount(
      therapyId,
      filterBy,
      loginUser
    );

    logger.info(
      `Fetched  onboard count  for therapy ID: ${therapyId} by user: ${loginUser.userId}`
    );
    res.status(200).json({ onBoardCount });
  } catch (error) {
    logger.error(
      `Error retrieving therapy ID: ${req.params.id} by user: ${loginUser.userId} - ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const getCompletedCount = async (req, res, next) => {
  try {
    const { therapyId, filterBy } = { ...req.params, ...req.query };
    const loginUser = req.user;
    const completedCount = await DashboardService.getCompletedCount(
      therapyId,
      filterBy,
      loginUser
    );

    logger.info(
      `Fetched completed count for therapy ID: ${therapyId} by user: ${loginUser.userId}`
    );
    res.status(200).json({ completedCount });
  } catch (error) {
    logger.error(
      `Error retrieving therapy ID: ${req.params.id} by user: ${loginUser.userId} - ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getJourneyStatistics,
  getOnboardCount,
  getCompletedCount,
};
