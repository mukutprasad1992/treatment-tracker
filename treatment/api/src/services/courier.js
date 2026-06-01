const db = require('../config/database');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const CourierService = {
  getAllCourier: function () {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM courier`;
      db.query(sql, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error(
              "Error retrieving courier from database: " + error.message
            )
          );
        } else {
          resolve(result);
        }
      });
    });
  },

  getCouriersByTherapy: function (therapyId) {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM courier WHERE therapyId = ?`;
      db.query(sql, [therapyId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error(
              "Error retrieving courier from database: " + error.message
            )
          );
        } else {
          resolve(result);
        }
      });
    });
  },

  add: async function (courierData) {
    try {
      const {
        courierId,
        therapyId,
        courierName,
        description,
        defaultForCountry,
        defaultForType,
        externalIntegrationId,
      } = courierData;
      const result = await new Promise((resolve, reject) => {
        const sql = ` INSERT INTO courier (courierId, therapyId, courierName, description, defaultForCountry, defaultForType, integrationId) 
                                VALUES(?,?, ?, ?,?, ?, ?);`;

        db.query(
          sql,
          [
            courierId,
            therapyId,
            courierName,
            description,
            defaultForCountry.countryCode,
            defaultForType,
            externalIntegrationId,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding courier to database: " + error.message)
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
        `An error occurred while retrieving the courier for the therapy. error: ${error.message}`
      );
      throw error;
    }
  },

  deleteCourier: async function (courierId) {
    return new Promise((resolve, reject) => {
      // Check if the courierId is used in the shipment table
      const checkSql = `SELECT COUNT(*) as count FROM shipment WHERE courierId = ?`;
      db.query(checkSql, [courierId], (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(
            new Error("Error checking shipment for Courier in database: " + error.message)
          );
        } else {
          const count = result[0].count;
          if (count > 0) {
            reject(new Error("Unable to delete courier. This courier is currently associated with one or more shipments."));
          } else {
            // Proceed to delete the courier as it is not used in shipment
            const deleteSql = `DELETE FROM courier WHERE id = ?`;
            db.query(deleteSql, [courierId], (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(
                  new Error("Error deleting Courier from database: " + error.message)
                );
              } else {
                resolve({ message: "Courier deleted successfully" });
              }
            });
          }
        }
      });
    });
  },
  

  edit: async function (id, courierData) {
    try {
      const {
        courierId,
        therapyId,
        courierName,
        description,
        defaultForCountry,
        defaultForType,
        externalIntegrationId
      } = courierData;

      const result = await new Promise((resolve, reject) => {
        const sql = `UPDATE courier
                            SET courierId=?, therapyId=?, courierName=?, description=?,defaultForCountry=?, defaultForType=?, integrationId=? 
                            WHERE id= ?;`;

        db.query(
          sql,
          [
            courierId,
            therapyId,
            courierName,
            description,
            defaultForCountry,
            defaultForType,
            externalIntegrationId,
            id,
          ],
          async (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error Updating courier to database: " + error.message
                )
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
        `An error occurred while Error Updating courier to database. error: ${error.message}`
      );
      throw error;
    }
  },

  getCourier: async function (courierId) {
    try {
      const courierResult = await new Promise((resolve, reject) => {
        const couriersql = ` SELECT * FROM courier WHERE courierId = ? ;`;
        db.query(couriersql, [courierId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Courier from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return courierResult;
    } catch (error) {
      logger.error(
        `An error occurred while Error retrieving Courier from database: error: ${error.message}`
      );
      throw error;
    }
  },

  getCourierById: async function (id) {
    try {
      const courierResult = await new Promise((resolve, reject) => {
        const couriersql = ` SELECT * FROM courier WHERE id = ? ;`;
        db.query(couriersql, [id], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Courier from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return courierResult;
    } catch (error) {
      logger.error(
        `An error occurred while Error retrieving Courier from database: error: ${error.message}`
      );
      throw error;
    }
  },
};

module.exports = CourierService;