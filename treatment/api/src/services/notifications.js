const db = require('../config/database');
const worktasksService = require('../services/worktasks');
const { Server } = require('socket.io');
const socketPort = process.env.SOCKET_PORT;
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const io = new Server(socketPort, {
    cors: {
        origin: process.env.ORIGIN,
    },
});

const NotificationService = {

    getByUser: async function (userId) {
        try {
            const notifications = await new Promise((resolve, reject) => {

                const sql = ` SELECT *,wt.taskLink FROM notifications nt left join worktask wt on nt.workId=wt.workId  WHERE nt.status = 0 AND nt.userId=?`;

                db.query(sql, [userId], async (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error: ' + error.message));
                    }
                    else {
                        resolve({
                            notifications: result
                        });
                    }
                });
            });
            return notifications;

        }
        catch (error) {
            logger.error(
                `An error occurred while getting for user ID: ${userId}, error: ${error.message}`
              );
            throw error;
        }
    },

    addTherapyRequestLogs: async function (workId) {
        const worktask = await worktasksService.getWorktask(workId);
        const insertSQL = `
            INSERT INTO notifications (userId, message, createAt,workId)
            VALUES (?, ?, NOW(),?); `;
        try {
            await new Promise((resolve, reject) => {
                db.query(insertSQL, [worktask.userId, worktask.description, worktask.workId], (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        console.error('Error inserting notification log:', error);
                        return reject(error);
                    } else {
                        resolve(result);
                    }
                });
            });
            const userByWorkId = await worktasksService.getWorktask(workId);

            io.emit('notification', {
                userByWorkId: userByWorkId
            })
        }
        catch (error) {
            logger.error(
                `An error occurred while inserting notification log for work ID: ${workId}, error: ${error.message}`
              );
            throw error;
        }
    },

    markAsRead: async function (data) {
        try {
            const { workId, markAllAsRead, userId } = data;
            let qry = ``;
            let params = [];
            if (markAllAsRead) {
                qry = `UPDATE notifications SET status = 1 where userId=?;`;
                params = [userId];
            } else {
                qry = `UPDATE notifications SET status = 1 WHERE workId = ?;`;
                params = [workId];
            }
            await new Promise((resolve, reject) => {
                db.query(qry, params, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(new Error('Error: ' + error.message));
                    } else {
                        resolve(result);
                    }
                });
            });

            return { markAsRead: true };
        } catch (error) {
            logger.error(
                `An error occurred while update notifications SET status, error: ${error.message}`
              );
            throw error;
        }
    }
};

module.exports = NotificationService;