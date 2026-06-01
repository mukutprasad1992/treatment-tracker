const db = require("../config/database");
const worktasksService = require("../services/worktasks");

const EmailNotificationService = require("../services/email-notification");
const NotificationService = require("../services/notifications");
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const commentService = {
  getAllComments: async function (filter) {
    try {
      const paging = filter.nolimit ? `` : await getCommentsWithPaging(filter);

      const data = await new Promise((resolve, reject) => {
        const sql = `SELECT * FROM workcomment ${paging}`;
        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving comments from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      if (filter.nolimit) {
        return data;
      }

      // Get Total Count
      const totalcount =
        filter.totalcount === -1 ? await getCommentCount() : filter.totalcount;
      const result = {
        totalcount: totalcount,
        data: data,
      };
      return result;
    } catch (e) {
      logger.error(
        `An error occurred while retrieving all comments. error: ${e.message}`
      );
      console.error("An error occurred", e);
      throw e;
    }
  },

  getComment: async function (workId) {
    try {
      const commentResult = await new Promise((resolve, reject) => {
        const commentsql = ` SELECT * FROM workcomment WHERE workId = ? ;`;
        db.query(commentsql, [workId], (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving Comment from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      return commentResult;
    } catch (error) {
      logger.error(
        `An error occurred while retrieving comment. error: ${error.message}`
      );
      throw error;
    }
  },

  add: async function (commentData) {
    try {
      if (commentData) {
        // Update worktask table
        await new Promise((resolve, reject) => {
          const updateWorkSql = `UPDATE worktask SET taskStatus = '${commentData.workTaskStatus}', action = '${commentData.workAction}', lastUpdateAt = NOW() WHERE workId = ?;`;
          db.query(updateWorkSql, [commentData.workId], (error, result) => {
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

        // Update order table
        await new Promise((resolve, reject) => {
          const updateOrderSql = `UPDATE \`order\` SET orderStatus = '${commentData.orderStatus}', lastUpdateAt = NOW() WHERE orderId = ?;`;
          db.query(updateOrderSql, [commentData.orderId], (error, result) => {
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
        `;
        db.query(
          insertCommentSql,
          [
            commentData.comments,
            commentData.workId,
            commentData.createBy,
            commentData.createBy,
          ],
          (error, result) => {
            if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

              reject(
                new Error("Error adding comment to database: " + error.message)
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
        `An error occurred while adding the comment to the database. error: ${error.message}`
      );
      throw error;
    }
  },
};

async function getCommentsWithPaging(filter) {
  const page = filter.page || 1;
  const limit = filter.pagesize || 10;
  const offset = (page - 1) * limit;
  return ` LIMIT ${limit} OFFSET ${offset} `;
}

async function getCommentCount() {
  const sql = `SELECT count(*) as count FROM workcomment;`;
  const result = await executeQuery(sql);
  return result[0].count;
}

module.exports = commentService;
