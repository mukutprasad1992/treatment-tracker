const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');
const url = require('url');
const secretKey = process.env.JWT_SECRET_KEY;
const logger = require("../util/logger");

const verifyToken = (req, res, next) => {

    const parsedUrl = url.parse(req.url);
    if (parsedUrl.path === "/auth/login" || parsedUrl.path === "/auth/resetPassword" || parsedUrl.path === "/auth/changePassword") {
        return next();
    }

    const token = req.headers.authorization && req.headers.authorization.split(' ')[1];

    if (!token) {
        logger.info('Authorization token is missing');
        return res.status(httpStatus.UNAUTHORIZED || httpStatus.status.UNAUTHORIZED).json({
            error: {
                message: 'Authorization token is missing',
            },
        });
    }

    jwt.verify(token, secretKey, async (err, decoded) => {
        if (err) {
            return next(new ApiError(httpStatus.UNAUTHORIZED || httpStatus.status.UNAUTHORIZED, 'Invalid token'));
        }

        req.user = decoded.user;
        next();
    });


};


module.exports = verifyToken;
