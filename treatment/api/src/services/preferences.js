const db = require('../config/database');
const moment = require('moment');
const userService = require('../services/user');
const fs = require('fs');
const path = require('path');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const preferencesService = {

  getDefault: function () {
    return new Promise((resolve, reject) => {
      try {
        const filePath = path.join(__dirname, '../../templates', 'userpreference.json');
        let preferencesTemplate = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (preferencesTemplate) {
          resolve(preferencesTemplate);
        } else {
          reject(new Error('No default template exists..!'));
        }
      }
      catch (e) {
        reject(new Error(e.message));
      }
    });
  },

  getByUser: async function (userId) {
    try {

      const preferences = await new Promise((resolve, reject) => {

        const sql = ` SELECT * FROM userpreference WHERE userId=?; `;
        db.query(sql, [userId], async (error, userpreferences) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error adding user to database: ' + error.message));
          }
          else {
            try {
              const filePath = path.join(__dirname, '../../templates', 'userpreference.json');
              let preferencesTemplate = JSON.parse(fs.readFileSync(filePath, 'utf8'));

              updateJsonTemplate(preferencesTemplate, userpreferences);

              resolve(preferencesTemplate);

            } catch (error) {
              reject(new Error('Failed to save permissions: ' + error.message));
            }
          }
        });

      });

      return preferences;

    }
    catch (error) {
      logger.error(
        `An error occurred while retrieving preference by user, error: ${error.message}`
      );
      throw error;
    }
  },

  save: async function (userId, preferences) {

    try {
      const prefs = Object.entries(preferences).map(([key, value]) => [userId, key, value]);

      const result = await new Promise((resolve, reject) => {

        const sql = ` INSERT INTO userpreference (userId, preferenceName, preferenceValue)
                        VALUES ?
                      ON DUPLICATE KEY UPDATE
                      preferenceValue = VALUES(preferenceValue);;`;

        db.query(sql, [prefs], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error: ' + error.message));
          }
          else {
            resolve(result);
          }
        });

      });
      return result;

    }
    catch (error) {
      logger.error(
        `An error occurred while save preference by user, error: ${error.message}`
      );
      throw error;
    }
  },
};

function updateJsonTemplate(template, preferences) {
  preferences.forEach(pref => {

   
    template[pref.preferenceName] = pref.preferenceValue;
  });
}


module.exports = preferencesService;
