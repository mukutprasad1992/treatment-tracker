const path = require('path');
const { createLogger, format, transports } = require('winston');
const moment = require('moment');
const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

const apiLogLevel = process.env.APILOGLEVEL || 'info';
const apiTracer = createLogger({
    level: apiLogLevel,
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
                return `[${info.timestamp}]:[${info.level}]: ${info.message}`;
            })
    ),
    transports: [
        new transports.File({
            filename: `${process.env.LOGPATH}` + moment(Date.now()).format('YYYYMMDD') + '_apiCalls.log',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
            colorize: true
        }),
        new transports.Console({
            level: process.env.APILOGLEVELGUI || apiLogLevel,
            handleExceptions: true,
            json: true,
            colorize: true,
            // format: format.simple()
        })
    ],

    exitOnError: false
});

module.exports = apiTracer;