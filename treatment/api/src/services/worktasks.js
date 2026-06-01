const db = require('../config/database');
const moment = require('moment');

const EmailNotificationService = require('../services/email-notification');
const NotificationService = require('../services/notifications');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const worktasksService = {

  getWorktask: async function (workId) {
    try {
      const worktasks = await new Promise((resolve, reject) => {

        const sql = ` SELECT * FROM worktask WHERE workId=?; `;
        db.query(sql, [workId], async (error, result) => {
          if (error) { 
            logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error: ' + error.message));
          } else if (result && result.length > 0) {
            resolve(result[0]);
          } else {
            resolve({});
          }
        });

      });

      return worktasks;

    }
    catch (error) {
      logger.error(
        `An error occurred while retrieving work task for work ID: ${workId}, error: ${error.message}`
      );
      throw error;
    }
  },


  getByUser: async function (userId, filter) {
    try {
      const paging = filter.nolimit ? `` : await getWorkTasksWithPaging(filter);

      let whereClause = `WHERE userId = ?`;
      if (filter.showCompleted === false) {
        whereClause += ` AND taskStatus != 'complete'`;
      }

      // Get Data
      const worktasks = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM worktask ${whereClause} ORDER BY dueDate DESC ${paging};`;
        db.query(sql, [userId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });

      if (filter.nolimit) {
        return worktasks;
      }

      // Get Total Count 
      const totalcount = filter.totalcount === -1 ? await getWorkTaskCount(whereClause,userId) : filter.totalcount;

      const result = {
        totalcount: totalcount,
        data: worktasks
      };

      return result;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving work task count, error: ${error.message}`
      );
      throw error;
    }
  },



  saveStatus: async function (workId, worktaskStatusData) {
    try {
      if (worktaskStatusData.status) {
        // Update worktask table
        let actionCondition = ``;
        let taskStatusCondition = ``;
        if (worktaskStatusData.status === "approve") {
          actionCondition += ` ,action = 'approve' `;
          taskStatusCondition += ` taskStatus = 'Complete' `;
        }

        if (worktaskStatusData.status === "reject") {
          actionCondition += ` ,action = 'other' `;
          taskStatusCondition += ` taskStatus = 'Complete' `;
        }

        if (worktaskStatusData.status === "comment") {
          actionCondition += ` ,action = 'other' `;
          taskStatusCondition += ` taskStatus = 'InProgress' `;
        }

        await new Promise((resolve, reject) => {
          const updateWorkSql = `UPDATE worktask SET ${taskStatusCondition}  ${actionCondition}, lastUpdateAt=NOW() WHERE workId = ?;`;
          db.query(updateWorkSql, [workId], (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error updating worktask status in database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          });
        });
        // update status in therapyaccess

        let statusCondition = ``;

        if (worktaskStatusData.status === "approve") {
          statusCondition = ` status = 'approved', `;
        } else if (worktaskStatusData.status === "reject") {
          statusCondition = ` status = 'rejected', `;
        }

        await new Promise((resolve, reject) => {
          const updateOrderSql = `UPDATE therapyaccess SET ${statusCondition} lastUpdateAt=NOW() WHERE workId=? AND status = 'pending';`;
          db.query(updateOrderSql, [workId], (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error(
                  "Error updating order status in database: " + error.message
                )
              );
            } else {
              resolve(result);
            }
          });
        });
      }

      // Insert into workcomment table
      const result = await new Promise((resolve, reject) => {
        const insertCommentSql = `
          INSERT INTO workcomment (comments, workId, createBy,lastUpdateBy, lastUpdateAt, createAt
          ) VALUES (?, ?, ?, ?, NOW(), NOW());
        `
        db.query(insertCommentSql, [worktaskStatusData.comments, workId, worktaskStatusData.createBy, worktaskStatusData.createBy], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(new Error('Error adding comment to database: ' + error.message));
          } else {
            resolve(result);
          }
        });
      });

      return result;

    }
    catch (error) {
      logger.error(
        `An error occurred while save status, error: ${error.message}`
      );
      throw error;
    }
  },

};

async function getWorkTasksWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
};

async function getWorkTaskCount(whereClause,userId) {
  count = await new Promise((resolve, reject) => {
    const sql = `SELECT count(*) as count FROM worktask ${whereClause};`;
    db.query(sql, [userId], (error, result) => {
      if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

        reject(new Error('Error: ' + error.message));
      } else {
        resolve(result[0].count);
      }
    });
  });
  return count;
};


module.exports = worktasksService;
