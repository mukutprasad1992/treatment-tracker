const db = require('../config/database');
const moment = require('moment');
const userService = require('../services/user');
const EmailNotificationService = require('../services/email-notification');
const NotificationService = require('../services/notifications');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const AccessRequestsService = {

  getAll: function (filter) {
    return new Promise((resolve, reject) => {

      let sql = ``;
      // For Data Segregation

      if (!filter.loginUser.superuser) {
        let condition = ` WHERE (ta.status = 'approved' OR ta.status = 'revoked') AND ta.userId = '${filter.loginUser.userId}'`;

        sql = ` SELECT DISTINCT 
                      t.*
                    FROM therapyaccess ta 
                      JOIN datavisibility d ON ta.organizationId = d.organizationId
                      JOIN therapy t ON t.therapyId = d.therapyId
                      LEFT JOIN worktask w ON ta.workId = w.workId
                      LEFT JOIN user_work uw ON w.workId = uw.workId
                   ${condition} ;`;
      }
      else {
        sql = ` SELECT t.* FROM therapy t; `;
      }
      db.query(sql, (error, result) => {
        if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

          reject(new Error('Error retrieving from database: ' + error.message));
        } else {
          resolve(result);
        }
      });

    });
  },

  getByUser: async function (userId) {

    try {
      const userResult = await new Promise((resolve, reject) => {
        const sql = ` SELECT DISTINCT 
                        @rowid := @rowid + 1 AS ROWID, ta.userId, ta.organizationId, t.therapyId, t.name, ta.status, t.phase, t.startDate, t.endDate, w.userid as approver, w.createAt as taskDate, w.dueDate as taskDueDate 
                      FROM (SELECT @rowid := 0) dummy, therapyaccess ta 
                        JOIN datavisibility d ON ta.organizationId = d.organizationId
                        JOIN therapy t ON t.therapyId = d.therapyId
                        LEFT JOIN worktask w ON ta.workId = w.workId
                        LEFT JOIN user_work uw ON w.workId = uw.workId
                      WHERE ta.userId = ?;`;

        db.query(sql, [userId], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error retrieving from database: ' + error.message));
          } else if (result && result.length === 0) {
            resolve([]);
          }
          else {
            resolve(result);
          }
        });
      });

      return userResult;

    } catch (error) {
      logger.error(
        `Error while has been fetching user. error: ${error.message}`
      );
      throw error;
    }
  },

  save: async function (AccessRequestsData) {
    try {
      const { userId, therapyId, justification, loginUser } = AccessRequestsData;

      await userService.getuser(userId, loginUser);

      const approver = await userService.getTherapyAccessApproverByTherapyId(therapyId);


      if (approver && Object.keys(approver).length === 0) {
        logger.error(`Approver not available for Therapy ID: ${therapyId}`);
        throw new Error('The approver is not available in the organization.');
      }

      let workId = await new Promise((resolve, reject) => {

        const sql = ` CALL save_TherapyAccessRequest(?, ?, ?, ?); `;
        db.execute(sql, [loginUser.userId, userId, therapyId, justification], async (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            logger.error(`Error adding AccessRequest to database for User ID: ${userId}, Therapy ID: ${therapyId}. Details: ${error.message}`);
            reject(new Error('Error adding AccessRequest to database: ' + error.message));
          }
          else {
            logger.info(`Successfully saved therapy access request in the database for User ID: ${userId}, Therapy ID: ${therapyId}`);
            resolve(result);
          }
        });

      });

      if (logger.isDebugEnabled()) {
        logger.debug(`<--workId for Therapy Access Request [${loginUser.userId}, ${userId}, ${therapyId}, ${justification}] ---> ${workId}`, {sourceFile: __filename});
      };

      workId = workId[0][0]._workId;
      try {
        await EmailNotificationService.addEmailLogs(workId);

        logger.info(`Successfully added email for workId: ${workId}`);
      } catch (emailError) {
        logger.error(`Failed to add email for workId: ${workId}. Details: ${emailError.message}`);

        throw new Error(`Failed to add email notification for workId: ${workId}, Error: `, emailError.message)
      }


      try {
        await NotificationService.addTherapyRequestLogs(workId);
        logger.info(`Successfully added therapy request for workId: ${workId}`);
      } catch (notificationError) {
        logger.error(`Failed to add therapy request for workId: ${workId}. Details: ${notificationError.message}`);
        throw new Error(`Failed to add therapy request for workId: ${workId}, Error: `, notificationError.message)
      }

      return workId;

    }
    catch (error) {
      logger.error(`Failed to add therapy request. Error: ${notificationError.message}`);
      throw error;
    }
  },


  userAccess: async function (userId) {
    try {
      const sql = `
        SELECT rs.*,
          CASE
            WHEN MAX(p.action = 'full') THEN 'full'
            ELSE 'readonly'
          END as action
        FROM \`user\` u
        INNER JOIN user_role ur ON ur.userId = u.userId
        INNER JOIN \`role\` r ON r.roleId = ur.roleId
        INNER JOIN permission p ON p.roleId = r.roleId
        INNER JOIN resource rs ON rs.resourceId = p.resourceId
        WHERE u.userId = ?
        GROUP BY rs.resourceId;
      `;

      const userResult = await new Promise((resolve, reject) => {
        db.query(sql, [userId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error retrieving from database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return userResult;

    } catch (error) {
      logger.error(`Failed to user access therapy request. Error: ${error.message}`);
      throw error;
    }
  },


  revokeTherapy: async function (userId, therapyId) {
    try {
      const qry = `UPDATE therapyaccess ta INNER JOIN datavisibility d 
      ON ta.organizationId = d.organizationId
      INNER JOIN therapy t ON t.therapyId = d.therapyId
      SET ta.status = 'revoked', ta.lastUpdateAt = NOW()
      WHERE ta.userId = ? AND t.therapyId = ? AND ta.status in ('approved', 'pending')` ;

      const result = await new Promise((resolve, reject) => {
        db.query(qry, [userId, therapyId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error retrieving from database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });
      return result;
    } catch (error) {
      logger.error(`Failed to user revoke therapy request. Error: ${error.message}`);
      throw error;
    }
  }

};


module.exports = AccessRequestsService;
