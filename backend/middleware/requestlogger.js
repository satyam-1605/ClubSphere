const logger = require("../utils/logger");

const requestLogger = (req, res, next) => {

    const start = Date.now();

    // When response finishes
    res.on("finish", () => {

        const duration = Date.now() - start;

        const logMessage =
            `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

        if (res.statusCode >= 500) {
            logger.error(logMessage);
        } 
        else if (res.statusCode >= 400) {
            logger.warn(logMessage);
        } 
        else {
            logger.http(logMessage);
        }

    });

    next();
};

module.exports = requestLogger;