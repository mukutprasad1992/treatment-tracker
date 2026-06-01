const { use } = require('react');
const preferencesService = require('../services/preferences');
const logger = require("../util/logger");

const _default = async (req, res, next) => {
  try {
    const defaultPreferences = await preferencesService.getDefault();
    logger.info(`Default preferences has been Fetched successfully.`);
    res.json(defaultPreferences);
  } catch (error) {
    // next(error);
    logger.error(`Error while fetching preferences: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const save = async (req, res, next) => {
  try {
    const id = req.params.id;
    const preferences = req.body;

    const user = await preferencesService.save(id, preferences);
    logger.info(`The user has been saved successfully.`);
    res.json({ message: "The user has been saved successfully..!", user });
  } catch (error) {
    logger.error(`Error while saved preferences: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getByUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await preferencesService.getByUser(userId);
    logger.info(
      `The preferences has been fetched successfully for user ${userId}.`
    );
    res.status(200).json({ user });
  } catch (error) {
    logger.error(
      `Error while fetching preferences for user ${req.params.id}, Error: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};
module.exports = { _default, save, getByUser };