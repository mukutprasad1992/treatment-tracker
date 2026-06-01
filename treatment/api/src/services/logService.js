const db = require('../config/database');

const logRequest = (req, res, next) => {
    const requestTimestamp = new Date();

    const fullUrl = req.protocol + '://' + req.get('host') + req.originalUrl;

    const logData = {
        userId: req.user ? req.user.userId : "NULL",
        requestUrl: fullUrl,
        requestData: JSON.stringify({
            method: req.method,
            body: req.body,
            query: req.query,
        }),
        responseHttpCode: null,
        response: null,
        ipAddress: req.ip,
        requestTimestamp: requestTimestamp,
        responseTimestamp: null,
        requestHeaders: JSON.stringify(req.headers),
    };
    // Save the original res.json function
    const originalJson = res.json.bind(res);

    // // Wrap res.json to capture response data
    res.json = (body) => {
        logData.responseHttpCode = res.statusCode;
        logData.response = JSON.stringify(body);
        logData.responseTimestamp = new Date();

        // Insert log entry into the database
        insertLogs(logData).catch(error => {
            throw error;
            console.error('Failed to log request:', error);
        });
        // Call the original res.json function with the body
        return originalJson(body);
    };

    next();
};

const insertLogs = async (logData) => {
    try {
        const query = `INSERT INTO api_logs 
        (userid, requestUrl, requestData, responseHttpCode, response, ipAddress, requestTimestamp, responseTimestamp, requestHeaders)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            logData.userId,
            logData.requestUrl,
            logData.requestData,
            logData.responseHttpCode,
            logData.response,
            logData.ipAddress,
            logData.requestTimestamp,
            logData.responseTimestamp,
            logData.requestHeaders
        ];

        db.query(query, values);
    } catch (error) {
        logger.error(
            `An error occurred while insert logs, error: ${error.message}`
          );
        throw error;
    }
};

module.exports = { logRequest };
