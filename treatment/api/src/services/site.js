const db = require('../config/database');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const SiteService = {

    getSitesList: async function (therapyId) {
        try {

            const siteResult = await new Promise((resolve, reject) => {

                const therapysql = `SELECT * FROM sitelocation 
                                    INNER JOIN therapy_site
                                    ON therapy_site.siteId = sitelocation.siteId 
                                    WHERE therapy_site.therapyId = ?;`;
                db.query(therapysql, [therapyId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving roles from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return siteResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving sites list, error: ${error.message}`
              );
            throw error;
        }
    },

    getSitesByOrgId: async function (orgId) {
        try {
            const siteResult = await new Promise((resolve, reject) => {

                const therapysql = `SELECT * FROM sitelocation WHERE ownerOrgId = ?;`;
                db.query(therapysql, [orgId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving Sites from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return siteResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving sites by organization id: ${orgId}, error: ${error.message}`
              );
            throw error;
        }
    },

    getSitesBySiteId: async function (id) {
        try {
            const siteResult = await new Promise((resolve, reject) => {

                const sitesql = `SELECT * FROM sitelocation WHERE siteId = ?;`;
                db.query(sitesql, [id], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving Sites from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return siteResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving sites by site id: ${orgId}, error: ${error.message}`
              );
            throw error;
        }
    },



    getsites: async function (filter) {

        let condition = '';

        if (filter && filter.therapyId) {
            condition = `
            AND s.siteId NOT IN (
                SELECT siteId
                FROM therapy_site
                WHERE therapyId = '${filter.therapyId}'
            )`;
        }

        const sql = `
        SELECT s.*
        FROM sitelocation s
        WHERE 1=1 ${condition};`;


        return new Promise((resolve, reject) => {
            db.query(sql, (error, result) => {
                if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                    console.error('Error retrieving sites from database:', error.message);
                    reject(new Error('Error retrieving sites from database: ' + error.message));
                } else {
                    resolve(result);
                }
            });
        });
    },



    addSites: async function (therapyId, sites) {
        try {

            const therapySites = sites.map(siteId => [therapyId, siteId]);

            const sql = ` INSERT INTO therapy_site (therapyId, siteId) VALUES ? ; `;

            const insertResult = await new Promise((resolve, reject) => {
                db.query(sql, [therapySites], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error adding site to therapy: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return insertResult;

        } catch (error) {
            logger.error(
                `An error occurred while save site, error: ${error.message}`
              );
            throw error;
        }
    },

    editSite: async function (siteId, sitesData) {
        try {
            const sql = ` UPDATE sitelocation SET siteName = ?, type = ?, description = ?, street1 = ?, street2 = ?, city = ?, state=?, zip=?, country=?,contactName=?,contactPhone=?,contactEmail=?, lastUpdateAt=NOW()  WHERE siteId = ?; `;
            const values = [
                sitesData.siteName,
                sitesData.type,
                sitesData.description,
                sitesData.street1,
                sitesData.street2,
                sitesData.city,
                sitesData.state,
                sitesData.zip,
                sitesData.country,
                sitesData.contactName,
                sitesData.contactPhone,
                sitesData.contactEmail,
                siteId
            ];
            const result = await new Promise((resolve, reject) => {
                db.query(sql, values, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error updating site to therapy: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return result;

        } catch (error) {
            logger.error(
                `An error occurred while update site, error: ${error.message}`
              );
            throw error;
        }
    },

    addSitesWithOrgId: async function (sites) {
        try {

            const sql = ` INSERT INTO sitelocation (siteId, ownerOrgId, siteName,type,street1,street2,city,state,country,description,zip,contactName,contactEmail,contactPhone,lastUpdateAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW()) ; `;
            const values = [
                sites.siteId,
                sites.ownerOrgId,
                sites.siteName,
                sites.type,
                sites.street1,
                sites.street2,
                sites.city,
                sites.state,
                sites.country,
                sites.description,
                sites.zip,
                sites.contactName,
                sites.contactEmail,
                sites.contactPhone
            ]
            const insertResult = await new Promise((resolve, reject) => {
                db.query(sql, values, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error adding site to therapy: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });
            return insertResult;
        } catch (error) {
            logger.error(
                `An error occurred while add site with organization, error: ${error.message}`
              );
            throw error;
        }
    },

    getSiteByTherapyId: async function (therapyId) {
        try {

            const siteResult = await new Promise((resolve, reject) => {

                const therapysql = `SELECT * FROM therapy_site where therapyId=?`;
                db.query(therapysql, [therapyId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving sites from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return siteResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving sites by therapy id: ${therapyId}, error: ${error.message}`
              );
            throw error;
        }
    },

    getSite: async function (siteId) {
        try {
            const siteResult = await new Promise((resolve, reject) => {
                const siteSql = ` SELECT * FROM sitelocation WHERE siteId = ? ;`;
                db.query(siteSql, [siteId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error retrieving sites from database: ' + error.message));
                    }
                    else {
                        resolve(result);
                    }
                });
            });

            return siteResult;

        } catch (error) {
            logger.error(
                `An error occurred while retrieving site, error: ${error.message}`
              );
            throw error;
        }
    },

    deleteSite: async function (id) {
        try {
            const result = await new Promise((resolve, reject) => {
                const deleteSiteSql = `DELETE FROM sitelocation WHERE siteId =?;`;

                db.query(deleteSiteSql, [id], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error deleting Site from database: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });
            return result;
        } catch (error) {
            logger.error(
                `An error occurred while delete site, error: ${error.message}`
              );
            throw error;
        }
    },
};

module.exports = SiteService;
