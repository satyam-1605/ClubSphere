const winston = require("winston");
const path = require("path");
const fs = require("fs");

// Ensure logs directory exists
const logsDir = path.join(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// ================= LOG LEVELS =================
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};

// ================= LOG COLORS =================
const colors = {
    error: "red",
    warn: "yellow",
    info: "green",
    http: "magenta",
    debug: "white",
};

winston.addColors(colors);

// ================= ENVIRONMENT LOG LEVEL =================
const getLogLevel = () => {
    const env = process.env.NODE_ENV || "development";
    return env === "development" ? "debug" : "info";
};

// ================= CONSOLE FORMAT =================
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    winston.format.colorize({ all: true }),
    winston.format.printf(({ timestamp, level, message }) => {
        return `${timestamp} ${level}: ${message}`;
    })
);

// ================= FILE FORMAT =================
const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// ================= TRANSPORTS =================
const transports = [

    // Console logs
    new winston.transports.Console({
        format: consoleFormat,
    }),

    // Error logs
    new winston.transports.File({
        filename: path.join(logsDir, "error.log"),
        level: "error",
        format: fileFormat,
        maxsize: 5242880,
        maxFiles: 5,
    }),

    // All logs
    new winston.transports.File({
        filename: path.join(logsDir, "combined.log"),
        format: fileFormat,
        maxsize: 5242880,
        maxFiles: 5,
    }),
];

// ================= CREATE LOGGER =================
const logger = winston.createLogger({
    level: getLogLevel(),
    levels,
    transports,
    exitOnError: false,
});

// ================= MORGAN STREAM =================
logger.stream = {
    write: (message) => {
        logger.http(message.trim());
    },
};

// ================= CONTEXT LOGGER =================
logger.withContext = (context = {}) => {
    return logger.child(context);
};

// ================= DATABASE QUERY LOGGER =================
logger.queryLog = (query, duration) => {
    if (process.env.NODE_ENV === "development") {
        logger.debug(`Query executed (${duration}ms): ${query}`);
    }
};

// ================= API LOGGER =================
logger.apiLog = (req, res, duration) => {

    const message =
        `${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`;

    if (res.statusCode >= 400) {
        logger.warn(message);
    } else {
        logger.http(message);
    }
};

// ================= AUTH LOGGER =================
logger.authLog = (userId, action, success = true) => {

    const status = success ? "SUCCESS" : "FAILED";

    logger.info(`Auth ${status} | user=${userId || "anonymous"} | action=${action}`);
};

// ================= RECOMMENDATION LOGGER =================
logger.recommendationLog = (userId, type, count) => {

    logger.info(
        `Recommendations generated | user=${userId} | type=${type} | count=${count}`
    );
};

// ================= AI LOGGER =================
logger.aiLog = (feature, tokens, duration) => {

    logger.info(
        `AI service used | feature=${feature} | tokens=${tokens} | duration=${duration}ms`
    );
};

// ================= ERROR WITH STACK =================
logger.errorWithStack = (message, error) => {

    logger.error(message, {
        message: error?.message,
        stack: error?.stack,
    });
};

// ================= PERFORMANCE LOGGER =================
logger.performance = (operation, duration) => {

    const threshold = 1000;

    if (duration > threshold) {
        logger.warn(`Slow operation | ${operation} | ${duration}ms`);
    } else {
        logger.debug(`Operation completed | ${operation} | ${duration}ms`);
    }
};

module.exports = logger;