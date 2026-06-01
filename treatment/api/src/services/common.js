const db = require('../config/database');
const moment = require('moment');
const fs = require('fs');
const path = require('path');
const logger = require("../util/logger");

const CommonService = {


    getCountriesList: async function () {
        const Countries = await new Promise((resolve, reject) => {
            try {

                const filePath = path.join(__dirname, '../../templates', 'countries.json');
                let CountriesList = JSON.parse(fs.readFileSync(filePath, 'utf8'));

                resolve(CountriesList);
            } catch (error) {
                logger.error(
                    `An error occurred while fetching the list of countries. error: ${e.message}`
                  );
                reject(new Error('Error: ' + error.message));
            }
        });
        return Countries;
    },

    getFieldNameList: async function () {
        const FieldNames = await new Promise((resolve, reject) => {
            try {

                const filePath = path.join(__dirname, '../../templates', 'fieldNames.json');
                let FieldNamesList = JSON.parse(fs.readFileSync(filePath, 'utf8'));

                resolve(FieldNamesList);
            } catch (error) {
                logger.error(
                    `An error occurred while retrieving the list of field names. error: ${e.message}`
                  );
                reject(new Error('Error: ' + error.message));
            }
        });
        return FieldNames;
    }
}



module.exports = CommonService;

