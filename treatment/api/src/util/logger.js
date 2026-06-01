const path = require ('path');
const { createLogger, format, transports } = require('winston');
const moment = require('moment');
const getCurrentLine = require('get-current-line').default;
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

// const customFormat = format((info) => {
//     if (info.sourceFile && info.line) {
//         info.message = `${info.message} [${info.sourceFile}: ${info.line}]`;
//     }
//     return info;
// })();

// const logger = createLogger({
//     level: 'debug',
//     format: format.combine(
//         format.timestamp({
//             format: 'YYYY-MM-DD HH:mm:ss.SSSz'
//         }),
//         format.printf(
//             info => `[${info.timestamp}]:[${info.level.toUpperCase()}]: ${info.message}`
//         ),
//         customFormat
//     ),
//     transports: [
//         new transports.File({
//             level: 'debug',
//             handleExceptions: true,
//             json: false,
//             filename: `${process.env.LOGPATH || './logs/'}` + moment().format('YYYYMMDD') + '.log',
//             maxsize: 5242880,
//             maxFiles: 5,
//             colorize: false
//         })
//     ],
//     exitOnError: false
// });

// function logWithSource(level, message, context) {
//     if (logger.isLevelEnabled(level)) {
//         const line = context ? getCurrentLine().line : null;
//         logger.log(level, message, { sourceFile: __filename, line })
//     }
// }

// module.exports = { logger, logWithSource };
const logger = createLogger({
    level: 'debug',
    handleExceptions: true,
    json: true,
    format: format.combine(
        format(info => {
            info.level = info.level.toUpperCase()
            return info;
        })(),
        format.timestamp({
            format: DATETIME_FORMAT
        }),
        format.printf(
            info => {
                if (info.sourceFile) {
                    const filename = path.relative(global.appRoot, info.sourceFile);
                    if (info.line) {
                        return `[${info.timestamp}]:[${info.level}] (${filename}:${info.line}): ${info.message}`;
                    } else {
                        return `[${info.timestamp}]:[${info.level}] (${filename}): ${info.message}`;
                    }
                    // return `[${info.timestamp}]:[${info.level}] (${filename}:${info.line}}): ${info.message}`;
                } else {
                    return `[${info.timestamp}]:[${info.level}]: ${info.message}`;
                }
            })
    ),
    transports: [
        new transports.File({
            level: 'error',
            json: true,
            filename: `${process.env.LOGPATH}` + moment(Date.now()).format('YYYYMMDD') + '_error.log',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
            colorize: true
        }),
        new transports.File({
            filename: `${process.env.LOGPATH}` + moment(Date.now()).format('YYYYMMDD') + '_combined.log',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
            colorize: true
        }),
        new transports.Console({
            level: 'debug',
            handleExceptions: true,
            json: true,
            colorize: true,
            // format: format.simple()
        })
    ],

    exitOnError: false
});

module.exports = logger;