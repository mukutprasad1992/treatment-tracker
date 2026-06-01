const { use } = require('react');
const CommonService = require('../services/common');
const catchAsync = require('../util/catchAsync');
const logger = require("../util/logger");



const countriesList = async (req, res, next) => {
  try {
    const countries = await CommonService.getCountriesList();
    logger.info(
      `Countries access request list fetched successfully: ${JSON.stringify(
        countries
      )}.`
    );
    res.status(200).json({ countries });
  } catch (error) {
    logger.error(
      `Error while fetching countries access requests list: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const FieldNameList = async (req, res, next) => {
  try {
    const fieldNames = await CommonService.getFieldNameList();
    logger.info(
      `Field name list has been fetched successfully: ${JSON.stringify(
        fieldNames
      )}.`
    );
    res.status(200).json({ fieldNames });
  } catch (error) {
    logger.error(`Error while fetching Field name list: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};





module.exports = { countriesList,FieldNameList };