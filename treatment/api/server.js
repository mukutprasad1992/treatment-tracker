// Import the express module
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerDocument = require('./swagger.json');
const config = require('./src/config/config');
const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const httpStatus = require('http-status');
const checkAuth = require('./src/middlewares/checkAuth');
const EmailService = require('./src/util/sendEmail');
const cron = require('node-cron');
const logger = require("./src/util/logger");
const apiTracer = require('./src/util/apiTracer');
const db = require('./src/config/database');
var path = require('path');
global.appRoot = path.resolve(__dirname);

// Create an instance of an express application
const app = express();
const options = {
    swaggerDefinition: swaggerDocument,
    apis: ['./src/routes/v1/login.route.js', './src/routes/v1/user.route.js', './src/routes/v1/role.route.js', './src/routes/v1/organization.route.js']
};

const swaggerSpec = swaggerJsdoc(options);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.options('*', cors());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 }));
app.use(cookieParser());

const router = express.Router();

// Middleware to log each request
app.use((req, res, next) => {
    // Log request
    if (apiTracer.isDebugEnabled()) {
        apiTracer.debug(`Incoming Request: 
    method: ${req.method},
    url: ${req.url},
    body: ${apiTracer.isSillyEnabled()?JSON.stringify(req.body):'[SKIPPED]'},
    headers: ${apiTracer.isSillyEnabled()?JSON.stringify(req.headers):'[SKIPPED]'},
    timestamp: ${new Date().toISOString()}`
        );

        // Get original send function
        const originalSend = res.send;

        // Override send function
        res.send = function (body) {
            // Log response
            apiTracer.debug(`Outgoing Response: 
    method: ${req.method},
    url: ${req.url},
    statusCode: ${res.statusCode},
    body: ${apiTracer.isSillyEnabled()?body:'[SKIPPED]'},
    timestamp: ${new Date().toISOString()}`
            );

            // Call original send function
            originalSend.call(this, body);
        };
    }
    next();
});

// Import routes
const routes = require('./src/routes/v1');
app.use('/api/v1', checkAuth, routes);

if (process.env.EMAIL_ENABLED === 'true') {
  cron.schedule("*/1 * * * *", () => {
    EmailService.sendEmail();
  });
}

// Start the server and listen on the defined port
let server = app.listen(config.port, () => {
    logger.info(`App listening on port ${config.port}`);
    console.log(`Swagger docs are available on http://localhost:${config.port}/api-docs`);
});

const exitHandler = (error) => {
    if (error) {
        logger.error(`Error: ${error.message}`);
        logger.error(error.stack);
    }
    logger.error('Exit handler triggered');
    if (server) {
        server.close(() => {
            logger.info('Server closed');
            process.exit(1);
        });
    } else {
        process.exit(1);
    }
};

process.on('uncaughtException', exitHandler);
process.on('unhandledRejection', exitHandler);
process.on('SIGTERM', exitHandler);
process.on('SIGINT', exitHandler);

module.exports = app;
