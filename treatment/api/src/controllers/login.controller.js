const httpStatus = require("http-status");
const catchAsync = require("../util/catchAsync");
const con = require("../config/database");
const jwt = require("jsonwebtoken");
const UserService = require("../services/user");
const AccessRequestsService = require("../services/access-requests");
const logger = require("../util/logger");
const EmailNotificationService = require("../services/email-notification");
const bcrypt = require("bcrypt");
const auditTrail = require('../middlewares/auditlogs');


const SECRET_KEY = process.env.JWT_SECRET_KEY;

async function processAudit({action, userId, clientReq, outcome}) {
  const detail = {
    orignal: null,
    updated: {
      outcome: outcome,
      clientIp: clientReq?.ip,
      ...clientReq?.headers,
    }
  };

  const auditEntry = {
    changeAt: new Date(),
    changeBy: 'System',
    detail: JSON.stringify(detail),
    summary: `User "${userId}" attempted action "${action}": ${outcome}`,
    event: action,
    bizEntityType: 'User',
    EntityId: userId
  };

  await auditTrail.insertAuditTrail(auditEntry);
}

const login = catchAsync(async (req, res, next) => {
  const { user, password, isEmail, isUser } = req.body;
  try {
    const userData = await getUserData(user, password, isEmail, isUser);

    if (logger.isSillyEnabled()) {
      logger.silly(`userData: ${userData}`);
    }

    if (!userData) {
      logger.warn(`Failed login attempt for email or userId: ${user}`);
      processAudit({action: 'login', userId: user, clientReq: req, outcome: 'failed'});
      return res
        .status(httpStatus.UNAUTHORIZED || httpStatus.status.UNAUTHORIZED)
        .json({ message: "Username or password incorrect" });
    }

    const userpreference = await UserService.getPreference(userData.userId);
    const token = jwt.sign({ user: userData }, SECRET_KEY, {
      expiresIn: "24h",
    });
    const responseData = {
      statusCode: httpStatus.OK || httpStatus.status.OK,
      data: {
        user: userData,
        token: token,
        preferences: userpreference,
      },
      message: null,
    };

    logger.info(`User logged in successfully: ${userData.userId}`);
    processAudit({action: 'login', userId: userData.userId, clientReq: req, outcome: 'success'});
    return res.status(httpStatus.OK || httpStatus.status.OK).json(responseData);
  } catch (err) {
    logger.error("Error during login process:", err);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR ||httpStatus.status.INTERNAL_SERVER_ERROR)
      .json({ error: err.message });
  }
});

async function verifyPassword(plainTextPassword, hashedPassword) {
  const match = await bcrypt.compare(plainTextPassword, hashedPassword);
  return match;
}

async function hashPassword(plainTextPassword) {
  const saltRounds = 10; // Higher is safer but slower
  const hashedPassword = await bcrypt.hash(plainTextPassword, saltRounds);
  return hashedPassword;
}

async function getUserData(user, password, isEmail, isUser) {
  let qryForPasswordFromEmail = ` SELECT u.email, u.password FROM user u WHERE ${
    isEmail ? "u.email=?" : "u.userId=?"
  } AND isActive = 1 ;`;

  const userPasswordOnEmail = await new Promise((resolve, reject) => {
    con.query(qryForPasswordFromEmail, [user], (error, result) => {
      if (error) {
        reject(new Error("Error retrieving from database: " + error.message));
      } else {
        resolve(result);
      }
    });
  });

  if (userPasswordOnEmail && userPasswordOnEmail.length) {
    let storedPassword =
      userPasswordOnEmail[userPasswordOnEmail.length - 1].password;
    let isHashedPasswordMatched = storedPassword?.startsWith("$2b")?
      (await verifyPassword(`${password}-${process.env.APP_SECRET_KEY}`, storedPassword)):
      (storedPassword === password);
    if (logger.isDebugEnabled()) {
      logger.debug(`isHashedPasswordMatched: ${isHashedPasswordMatched}`);
    }
    if (isHashedPasswordMatched) {
      let qry = ` SELECT u.userId, u.email, u.ownerOrgId as organizationId, o.securityLevel  
        , (CASE WHEN o.type = 'built-in' THEN TRUE ELSE FALSE END ) AS superuser 
        , o.type AS orgtype
        FROM user u 
        INNER JOIN organization o ON o.organizationId = u.ownerOrgId 
        WHERE ${isEmail ? "u.email=?" : "u.userId=?"} AND isActive = 1 ;`;
      return await new Promise((resolve, reject) => {
        con.query(qry, [user, password], (err, res) => {
          if (err) {
            // console.error("Error executing query:", err);
            logger.error("Error executing query:" + err);
            reject(err);
          } else if (res.length === 0) {
            resolve(null);
          } else {
            resolve(res[0]);
          }
        });
      });
    } else {
      return false;
    }
  } else {
    return false;
  }
}

const userAccess = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const access = await AccessRequestsService.userAccess(userId);

    logger.info(`Access retrieved for user ID: ${userId}`);
    res.status(200).json({ access });
  } catch (error) {
    logger.error(
      `Error retrieving access for user ID: ${userId} - ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const resetPassword = async (req, res, next) => {
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const emailData = {
    toEmail: req.body.email,
    html: `Code to reset password is ${resetCode}`,
  };

  try {
    const data = await EmailNotificationService.forgotPasswordEmail(emailData);
    if (data) {
      processAudit({action: 'resetPasswordRequest', userId: req.body.email, clientReq: req, outcome: 'Code Sent'});
      res
        .status(200)
        .json({ message: "Email sent successfully", resetKey: resetCode });
    } else {
      processAudit({action: 'resetPasswordRequest', userId: req.body.email, clientReq: req, outcome: 'failed'});
      res.status(500).json({ message: "Error sending email" });
    }
  } catch (error) {
    logger.error(`Error sending email - ${error.message}`);
    res.status(500).json({ error: error });
  }
};

const changePassword = async (req, res, next) => {
  const { userId, currentPassword, newPassword} = req.body;
  // if (!email || !currentPassword || !newPassword) {
  //   return res.status(400).json({
  //     message: "Email, current password, and new password are required",
  //   });
  // }

  try {
    const findUserQuery = "SELECT password FROM user WHERE userId = ?";
    con.query(findUserQuery, [userId], async (err, results) => {
      if (err) {
        // console.error("Error executing query:", err);
        logger.error("Error executing query:", err);
        processAudit({action: 'changePassword', userId: userId, clientReq: req, outcome: 'failed'});
        return res.status(500).json({ message: "Internal server error" });
      }

      if (results.length === 0) {
        processAudit({action: 'changePassword', userId: userId, clientReq: req, outcome: 'no such user'});
        return res.status(404).json({ message: "User not found" });
      }
      const storedPassword = results[0].password;
      // console.log("-----storedPassword----->", storedPassword);
      let isHashedPasswordMatched = storedPassword?.startsWith("$2b")?
        (await verifyPassword(`${currentPassword}-${process.env.APP_SECRET_KEY}`, storedPassword)):
        (storedPassword === currentPassword);
      if (logger.isDebugEnabled()) {
        logger.debug(`isHashedPasswordMatched: ${isHashedPasswordMatched}`);
      }
      if (isHashedPasswordMatched) {
        let getHashedNewPassword = await hashPassword(
          `${newPassword}-${process.env.APP_SECRET_KEY}`
        );
        const updatePasswordQuery =
          "UPDATE user SET password = ?, lastUpdateAt=NOW() WHERE userId = ?";
        con.query(
          updatePasswordQuery,
          [getHashedNewPassword, userId],
          (updateErr, updateResult) => {
            if (updateErr) {
              // console.error("Error executing update query:", updateErr);
              logger.error("Error executing update query:", updateErr);
              processAudit({action: 'changePassword', userId: userId, clientReq: req, outcome: 'failed - update'});
              return res
                .status(500)
                .json({ message: "Failed to update password" });
            }

            if (updateResult.affectedRows > 0) {
              processAudit({action: 'changePassword', userId: userId, clientReq: req, outcome: 'success'});
              return res
                .status(200)
                .json({ message: "Password updated successfully" });
            } else {
              processAudit({action: 'changePassword', userId: userId, clientReq: req, outcome: 'failed - update'});
              return res
                .status(500)
                .json({ message: "Failed to update password" });
            }
          }
        );
      }
      else {
        return res
          .status(401)
          .json({ message: "Current password is incorrect" });
      }
    });
  } catch (error) {
    logger.error("Error during password update:", error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = { login, userAccess, resetPassword, changePassword };
