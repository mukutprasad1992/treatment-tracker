const ResourceService = require('../services/resource');
const catchAsync = require('../util/catchAsync');
const logger = require("../util/logger");

const resourcelist = catchAsync(async (req, res, next) => {
  const resourcelist = await ResourceService.getResourceByRole("");
  logger.info(`Resource list has been fetched successfully.`);
  res.json({ resourcelist });
});


module.exports = { resourcelist };