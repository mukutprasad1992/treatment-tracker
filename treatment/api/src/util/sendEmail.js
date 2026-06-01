const nodemailer = require("nodemailer");
const dbConnection = require("../config/database");
const config = require("../config/config");
const ejs = require("ejs");
const logger = require("../util/logger");

const emailConfig = {
  emailid: process.env.EMAIL_SEND_FROM,
  serviceType: process.env.EMAIL_SERVICE_TYPE,
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE,
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS,
  sendRetry: process.env.EMAIL_SEND_RETRY || 3,
};

let transporter = null;
if (emailConfig.serviceType === "smtp") {
  transporter = nodemailer.createTransport({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.secure,
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass,
    },
  });
} else {
  transporter = nodemailer.createTransport({
    service: emailConfig.serviceType,
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass,
    },
  });
}

let allowDomainsFilter = "";
if (process.env.EMAIL_ALLOWED_DOMAINS) {
  allowDomainsFilter = `AND send_to REGEXP \'^[^@]+@(?:${process.env.EMAIL_ALLOWED_DOMAINS.replaceAll(
    ".",
    "\\."
  )})$\'`;
}

async function sendEmail() {
  // const selectQuery = `SELECT * FROM emaillogs WHERE send_to='lanke@blue-squared.com' AND send_status < 100 AND send_retries < ? LIMIT 5`;
  const selectQuery = `SELECT * FROM emaillogs WHERE send_status < 200 AND send_retries < ? ${allowDomainsFilter} LIMIT 5`;
  if (logger.isSillyEnabled()) {
    logger.silly("<--selectQuery-->: " + selectQuery);
  }
  dbConnection.query(selectQuery, [emailConfig.sendRetry], (error, results) => {
    if (error) {
      logger.error("Error querying emaillog table:" + JSON.stringify(error));
      // if (logger.isDebugEnabled()) {
      //   logger.debug("Error Detail:" + JSON.stringify(error));
      // }
      return;
    }

    results.forEach(async (row) => {
      try {
        let sendToEmail = row.send_to;

        const mailOptions = {
          from: emailConfig.emailid,
          to: sendToEmail,
          subject: row.email_subject,
          html: row.email_body,
        };

        transporter.sendMail(mailOptions, (sendError, info) => {
          logger.error("Get Error" + sendError);
          logger.info("Info" + info);
          if (sendError) {
            updateEmailLog(row.id, 200, sendError.message, null);
          } else {
            updateEmailLog(row.id, 100, info.response, new Date());
          }
        });
      } catch (err) {
        logger.error("Unexpected error:", err);
      }
    });
  });
}

function updateEmailLog(id, status, message, success_timestamp) {
  const updateQuery =
    "UPDATE emaillogs SET send_retries=send_retries+1, send_status = ?, message = ?, send_success_timestamp = ? WHERE id = ?";
  dbConnection.query(
    updateQuery,
    [status, message, success_timestamp, id],
    (updateError) => {
      if (updateError) {
        logger.error("Error updating email log:", updateError);
      }
    }
  );
}

async function SendReminderEmail() {
  const selectQuery = "SELECT * FROM worktask";

  dbConnection.query(selectQuery, (error, results) => {
    if (error) {
      console.error("Error querying emaillog table:", error);
    }
  });
}

module.exports = { sendEmail };
