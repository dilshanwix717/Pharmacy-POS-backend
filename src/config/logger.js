// import { createLogger, format, transports } from "winston";

// const logger = createLogger({
//     level: "info",
//     format: format.combine(
//         format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
//         format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
//     ),
//     transports: [
//         new transports.Console({
//             format: format.combine(
//                 format.colorize(),
//                 format.printf(({ timestamp, level, message }) => `${timestamp} [${level}]: ${message}`)
//             ),
//         }),
//         new transports.File({ filename: "logs/error.log", level: "error" }),
//         new transports.File({ filename: "logs/combined.log" }),
//     ],
// });

// export default logger;

import { createLogger, format, transports } from "winston";
import fs from "fs";
import path from "path";
import DailyRotateFile from "winston-daily-rotate-file";

// Ensure the logs directory exists
const logDir = "logs";
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

const logger = createLogger({
    level: "info",
    format: format.combine(
        format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
    ),
    transports: [
        // Console transport for development
        new transports.Console({
            format: format.combine(
                format.colorize(),
                format.printf(({ timestamp, level, message }) => `${timestamp} [${level}]: ${message}`)
            ),
        }),
        // File transport for error logs
        new transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error",
        }),
        // File transport for combined logs
        new transports.File({
            filename: path.join(logDir, "combined.log"),
        }),
        // Daily Rotate File transport
        new DailyRotateFile({
            filename: path.join(logDir, "application-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            maxFiles: "14d", // Keep logs for 14 days
        }),
    ],
});

export default logger;

/**
 * * Example usage:
 * ? Import the logger then use its functions to log messages.
 * ! The logger will log messages to the console and to the specified log files.
 *      import logger from "./config/logger";
 * 
 *      logger.info("This is an informational message");
 *      logger.warn("This is a warning message");
 *      logger.error("This is an error message");
 */