const db = require('../config/database');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const patientService = {
  getAllPatient: async function () {
    try {
      const patientResult = await new Promise((resolve, reject) => {
        const patientsql = `SELECT * FROM patientInfo ;`;
        db.query(patientsql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return patientResult;
    } catch (error) {
      logger.error(
        `An error occurred while get all patient details, error: ${error.message}`
      );
      throw error;
    }
  },

  getPatient: async function (PatientId) {
    try {
      const patientResult = await new Promise((resolve, reject) => {
        const patientsql = ` SELECT * FROM patientInfo WHERE patientId = ? ;`;
        db.query(patientsql, [PatientId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return patientResult;
    } catch (error) {
      logger.error(
        `An error occurred while get patient, error: ${error.message}`
      );
      throw error;
    }
  },

  getTreatmentForPatientSubject: async function (therapyID) {
    try {
      const treatmentDetailsResult = await new Promise((resolve, reject) => {
        const sql = ` SELECT patientId, subjectId, treatmentId FROM treatment WHERE therapyId = ? ;`;
        db.query(sql, [therapyID], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving treatment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });
      return treatmentDetailsResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving treatment from patient and subject, error: ${error.message}`
      );
      throw error;
    }
  },

  add: async function (PatientData) {
    try {
      const result = await new Promise((resolve, reject) => {
        const sql = `
                    INSERT INTO patientInfo (
                        patientId,
                        firstname,
                        lastname,
                        birthday,
                        medicalId
                    ) 
                    VALUES(?,?,?,?,?);`;

        db.query(
          sql,
          [
            PatientData.patientId,
            PatientData.firstname,
            PatientData.lastname,
            PatientData.birthday,
            PatientData.medicalId,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding Patient to database: " + error.message)
              );
            } else {
              resolve(result);
            }
          }
        );
      });

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while save patient, error: ${error.message}`
      );
      throw error;
    }
  },
};

module.exports = patientService;