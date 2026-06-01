const mysql = require('mysql2');
const config = require('./config');
const logger = require("../util/logger");
const { log } = require('console');

const MAX_RETRIES = config.maxRetries; // Number of times to retry connection
const RETRY_DELAY = config.retryDelay; // Delay between retries in milliseconds

const poolConfig = {
  connectionLimit: config.connectionLimit,
  host: config.host,
  port: config.mysqlport,
  user: config.user,
  password: config.password,
  database: config.database,
  multipleStatements: true,
  connectTimeout: config.connectionTimeout
};

function createPoolWithRetry(retries) {
  const pool = mysql.createPool(poolConfig);
  pool.getConnection((error, connection) => {
    if (error) {
      logger.error(`Database connection error: ${JSON.stringify(error)}`);
      if (retries > 0) {
        logger.info("Retrying connection...");
        if (logger.isDebugEnabled) {
          logger.debug(`Connection attempt: ${MAX_RETRIES - retries + 1}/${MAX_RETRIES}`);
        }
        setTimeout(() => createPoolWithRetry(retries - 1), RETRY_DELAY);
      } else {
        logger.error('Exceeded maximum retries, exiting...');
        process.exit(1); // Exit the process if the database connection fails
      }
    } else {
      logger.info("Database connected successfully.");
      connection.release(); // Release the connection back to the pool
    }
  });

  return pool;
}

const pool = createPoolWithRetry(MAX_RETRIES);

module.exports = pool;