const httpStatus = require('http-status');
const config = require('../config/config');
const ApiError = require('../utils/ApiError');

const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode ? 
        (httpStatus.BAD_REQUEST || httpStatus.status.BAD_REQUEST) : 
        (httpStatus.INTERNAL_SERVER_ERROR || httpStatus.status.INTERNAL_SERVER_ERROR);
    const message = error.message || (httpStatus[statusCode] || httpStatus.status[statusCode]);
    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};


const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;
  if (config.env === 'development' && !err.isOperational) {
    statusCode = (httpStatus.INTERNAL_SERVER_ERROR || httpStatus.status.INTERNAL_SERVER_ERROR);
    message = (httpStatus[statusCode] || httpStatus.status[statusCode]);
  }

  res.locals.errorMessage = err.message;

  const response = {
    code: statusCode,
    message,
    ...(config.env === 'development' && { stack: err.stack }),
  };

  if (config.env === 'development') {
    logger.error(err);
  }

  res.status(statusCode).send(response);
};

module.exports = {
  errorConverter,
  errorHandler,
};
