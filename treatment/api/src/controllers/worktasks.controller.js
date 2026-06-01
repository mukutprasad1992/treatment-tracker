const { use } = require('react');
const worktasksService = require('../services/worktasks');
const NotificationService = require('../services/notifications');
const auditTrail = require('../middlewares/auditlogs');
const logger = require("../util/logger");

const getWorktask = async (req, res, next) => {
  try {
    const workId = req.params.id;
    const user = await worktasksService.getWorktask(workId);
    const notificationData = {
      workId,
      markAllAsRead: false,
      userId: null,
    };
    await NotificationService.markAsRead(notificationData);
    logger.info(`Work task has been fetched successfully.`);
    res.status(200).json({ user });
  } catch (error) {
    logger.error(`Error while fetching work task: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getByUser = async (req, res, next) => {
  try {
    const loginUser = req.user;
    const userId = loginUser.userId;
    const { page, pagesize, totalcount, showCompleted } = req.query;

    const filter = {
      page: +page + 1 || 1,
      pagesize: +pagesize || 10,
      totalcount: totalcount || -1,
      nolimit: true,
      showCompleted: showCompleted === "true",
    };

    if (page && pagesize && pagesize > 0) {
      filter.nolimit = false;
    }
    const user = await worktasksService.getByUser(userId, filter);
    logger.info(`Work task details has been fetched successfully.`);
    res.status(200).json({ user });
  } catch (error) {
    logger.error(`Error while fetching work task: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const saveStatus = async (req, res, next) => {
  try {
    const workId = req.params.id;
    const worktaskStatusData = req.body;
    const user = await worktasksService.saveStatus(workId, worktaskStatusData);
    await auditTrail.auditlogs("WorkTask", "add", req);
    logger.info(`The worktask status has been saved successfully.`);
    res.json({
      message: "The worktask status has been saved successfully..!",
      user,
    });
  } catch (error) {
    logger.error(`Error while updating worktask status: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getWorktask, getByUser, saveStatus };