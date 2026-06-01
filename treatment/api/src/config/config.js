const dotenv = require('dotenv');
const path = require('path');
const Joi = require('joi');

const envList = {
  "local": ".env.local",
  "demo": ".env.demo",
  "development": ".env.development",
  "sprint": ".env.sprint",
  "production": ".env.production"
}

dotenv.config({ path: path.join(__dirname, `../../${envList[process.env.NODE_ENV || 'local']}`) });


const envVarsSchema = Joi.object()
  .keys({
    NODE_ENV: Joi.string().valid('production', 'development', 'sprint', 'demo', 'local').default('local'),
    PORT: Joi.number().default(3000),
    MYSQL_USER: Joi.string().required(),
    MYSQL_PASSWORD: Joi.string().required(),
  })
  .unknown();


const logger = require("../util/logger");
const { value: envVars, error } = envVarsSchema.prefs({ errors: { label: 'key' } }).validate(process.env);
logger.info("\n#################################################");
logger.info(`# Environment variables loaded: ${envVars.NODE_ENV}`);
logger.info(`# Connecting to database: ${envVars.MYSQL_DATABASE}`);
logger.info("#################################################");
if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}



module.exports = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  host: envVars.MYSQL_HOST,
  mysqlport: envVars.MYSQL_PORT,
  user: envVars.MYSQL_USER,
  password: envVars.MYSQL_PASSWORD,
  database: envVars.MYSQL_DATABASE,
  connectionLimit: envVars.MYSQL_CONNECTION_LIMIT,
  maxRetries: envVars.MAX_RETRIES,
  retryDelay: envVars.RETRY_DELAY,
  connectionTimeout: envVars.MYSQL_CONNECTION_TIMEOUT,
  appurl: envVars.APPURL || process.env.ORIGIN
};

