const db = require('../config/database');
const ejs = require('ejs');
const fs = require('fs');
const path = require('path');
const { appurl } = require('../config/config');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const emailConfig = {
    emailid: process.env.EMAIL_SEND_FROM
};

const EmailNotificationService = {

    addEmailLogs: async function (workId) {
        try {

            const worktaskUserResults = await new Promise((resolve, reject) => {
                const selectQuery = `
                        SELECT worktask.*, user.firstName, user.email 
                        FROM worktask 
                        JOIN user ON worktask.userId = user.userId 
                        WHERE worktask.workId = ?
                    `;
                db.query(selectQuery, [workId], (error, results) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        return reject(error);
                    }
                    resolve(results);
                });
            });

            if (worktaskUserResults.length === 0) {
                throw new Error("No task or user found for the provided workId.");
            }

            // Read the EJS template file
            const templatePath = path.join(__dirname, '../../emailtemplates/taskReminderEmail.ejs');
            const templateContent = fs.readFileSync(templatePath, 'utf-8');

            // Prepare data for template rendering
            const data = {
                userName: worktaskUserResults[0].firstName,
                worktaskResults: worktaskUserResults,
                fullUrl: `${appurl}/${worktaskUserResults[0].taskLink}`
            };

            // Render the EJS template with data
            const renderedTemplate = ejs.render(templateContent, data);

            // Use the first result to create the email subject
            const emailSubject = `${worktaskUserResults[0].name}`;
            const emailBody = renderedTemplate;

            const emailLogValues = [
                worktaskUserResults[0].email,
                emailConfig.emailid,
                emailSubject,
                emailBody
            ];

            const insertEmailLogQuery = `
                INSERT INTO emaillogs (send_to, send_from, email_subject, email_body)
                VALUES (?, ?, ?, ?) 
                `;

            await new Promise((resolve, reject) => {
                db.query(insertEmailLogQuery, emailLogValues, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        reject(error);
                    } else {
                        resolve(result);
                    }
                });
            });

        } catch (error) {
            logger.error(
                `An error occurred while save email logs. error: ${error.message}`
              );
            throw error;
        }

    },



    orderApprovalRequestEmail: async function (workId) {
        try {
          const OrderResults = await new Promise((resolve, reject) => {
            const selectQuery = `
                SELECT worktask.*, \`order\`.*, user.firstName, user.email
                FROM worktask
                LEFT JOIN user ON worktask.userId = user.userId
                INNER JOIN \`order\` ON \`order\`.workId = worktask.workId
                WHERE worktask.workId = ?`;
            db.query(selectQuery, [workId], (error, results) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                return reject(error);
              }
              resolve(results);
            });
          });

          if (OrderResults.length === 0) {
            throw new Error("No task or user found for the provided workId.");
          }

          const templatePath = path.join(
            __dirname,
            "../../emailtemplates/orderApprovalRequest.ejs"
          );
          const templateContent = fs.readFileSync(templatePath, "utf-8");

          const data = {
            userName: OrderResults[0].firstName,
            OrderResults: OrderResults,
          };

          const renderedTemplate = ejs.render(templateContent, data);

          const emailSubject = `${OrderResults[0].name}`;
          const emailBody = renderedTemplate;

          const emailLogValues = [
            OrderResults[0].email,
            emailConfig.emailid,
            emailSubject,
            emailBody,
          ];

          const insertEmailLogQuery = `
                INSERT INTO emaillogs (send_to, send_from, email_subject, email_body)
                VALUES (?, ?, ?, ?) 
            `;

          await new Promise((resolve, reject) => {
            db.query(insertEmailLogQuery, emailLogValues, (error, result) => {
              if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                reject(error);
              } else {
                resolve(result);
                logger.debug("Add Email For Order Approve Request");
              }
            });
          });
        } catch (error) {
            logger.error(
                `An error occurred while Add Email For Order Approve Request. error: ${error.message}`
              );
            throw error;
        }
    },



    orderApprovedEmail: async function (workId) {
        try {

            const orderApprovedResults = await new Promise((resolve, reject) => {

                const selectQuery = `
            SELECT worktask.*, \`order\`.*, user.firstName, user.email
            FROM worktask
            JOIN user ON worktask.userId = user.userId
            INNER JOIN \`order\` ON \`order\`.workId = worktask.workId
            WHERE worktask.workId = ?`;

            
            //    db.query(selectQuery, ["b5a9a65632e111efbbcfc8f75"], (error, results) => {
                db.query(selectQuery, [workId], (error, results) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        logger.warn(`Error retrieving details from database for ${workid}:`, error);
                        return reject(error);
                    }
                    resolve(results);
                });
            });


            if (orderApprovedResults.length === 0) {
                throw new Error("No task or user found for the provided workId.");
            }

            const templatePath = path.join(__dirname, '../../emailtemplates/orderApproved.ejs');
            const templateContent = fs.readFileSync(templatePath, 'utf-8');

            const data = {
                userName: orderApprovedResults[0].firstName,
                OrderResults: orderApprovedResults
            };

            const renderedTemplate = ejs.render(templateContent, data);

            const emailSubject = `${orderApprovedResults[0].name}`;
            const emailBody = renderedTemplate;

            const emailLogValues = [
                orderApprovedResults[0].email,
                emailConfig.emailid,
                emailSubject,
                emailBody
            ];

            const insertEmailLogQuery = `
                INSERT INTO emaillogs (send_to, send_from, email_subject, email_body)
                VALUES (?, ?, ?, ?) 
            `;

            await new Promise((resolve, reject) => {
                db.query(insertEmailLogQuery, emailLogValues, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        logger.warn(`Error adding email for ${workid}:`, error);
                        reject(error);
                    } else {
                        if (logger.isDebugEnabled()) {
                            logger.debug("Added Email For Order Approval");
                        };
                        resolve(result);
                    }
                });
            });

        } catch (error) {
            logger.error(
                `An error occurred while Add Email For Order Approve Request. error: ${error.message}`
              );
            throw error;
        }
    },

    therapyAccessApprovedEmail: async function (workId) {
        try {

            const therapyApprovedResults = await new Promise((resolve, reject) => {

                const selectQuery = `SELECT WT.* , U.firstName, U.email, 
                TH.therapyId, TH.sampleTypes, TH.treatmentStatuses,
                TH.name AS Therapy_Name , TH.phase , TH.status , TH.startDate,
                TH.endDate , TH.treatmentJourneySteps , TH.drugAvailabilityDelayDefault ,
                TH.modalityType, TH.modalitySubType
                FROM worktask AS WT
                INNER JOIN user AS U ON U.userId = WT.userId
                INNER JOIN workcomment ON workcomment.workId = WT.workId
                INNER JOIN therapyaccess ON therapyaccess.workId = WT.workId
                INNER JOIN therapy AS TH ON TH.ownerOrgId = therapyaccess.organizationId
                WHERE WT.workId = ?;`;

                db.query(selectQuery, [workId], (error, results) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        logger.warn(`Error retrieving details from database for ${workid}:`, error);
                        return reject(error);
                    }
                    resolve(results);
                });
            });


            if (therapyApprovedResults.length === 0) {
                logger.warn(`No task or user found for the provided workId: ${workId}`);
                throw new Error("No task or user found for the provided workId.");
            }

            const templatePath = path.join(__dirname, '../../emailtemplates/therapyAccessApproved.ejs');
            const templateContent = fs.readFileSync(templatePath, 'utf-8');

            const data = {
                userName: therapyApprovedResults[0].firstName,
                therapyApprovedResults: therapyApprovedResults
            };

            const renderedTemplate = ejs.render(templateContent, data);

            const emailSubject = `Therapy Access Approved`;

            const emailBody = renderedTemplate;

            const emailLogValues = [
                therapyApprovedResults[0].email,
                emailConfig.emailid,
                emailSubject,
                emailBody
            ];

            const insertEmailLogQuery = `
                INSERT INTO emaillogs (send_to, send_from, email_subject, email_body)
                VALUES (?, ?, ?, ?) 
            `;

            await new Promise((resolve, reject) => {
                db.query(insertEmailLogQuery, emailLogValues, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        logger.warn("Error adding email for Therapy Access Request Approval:", error);
                        reject(error);
                    } else {
                        resolve(result);
                        if (logger.isDebugEnabled()) {
                            logger.debug("Added Email For Therapy Access Request Approval");
                        };
                    }
                });
            });

        } catch (error) {
            logger.error(
                `An error occurred while Added Email For Therapy Access Request Approval, error: ${error.message}`
              );
            throw error;
        }
    },

    forgotPasswordEmail: async function (data) {
        try {
            const insertEmailLogQuery = `
                INSERT INTO emaillogs (send_to, send_from, email_subject, email_body)
                VALUES (?, ?, ?, ?) 
            `;
            const emailLogValues = [
                data.toEmail,
                emailConfig.emailid,
                "Reset Password",
                data.html
            ];

            const result = await new Promise((resolve, reject) => {
                db.query(insertEmailLogQuery, emailLogValues, (error, result) => {
                    if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

                        logger.warn("Error adding email for forgot password:", error);
                        reject(error);
                    } else {
                        if (logger.isDebugEnabled()) {
                            logger.debug("Added Email For Forgot Password");
                        };
                        resolve(result);
                    }
                });
            });
            return result.affectedRows > 0;
        } catch (error) {
            logger.error(
                `An error occurred while Added Email For Forgot Password, error: ${error.message}`
              );
            throw error;
        }
    }
};

module.exports = EmailNotificationService;


