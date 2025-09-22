import _default from "../utils/responseFormatter.js";
import logger from "../config/logger.js";

const { errorResponse } = _default;

const errorHandler = (err, req, res, next) => {
    const status = err.status || 500;
    const logLevel = status >= 500 ? "error" : "warn";

    // Log the error with appropriate log level
    logger[logLevel](`${err.message} | URL: ${req.originalUrl} | Stack: ${err.stack}`);

    // Avoid exposing stack trace in production
    const response = {
        message: err.message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    };

    res.status(status).json(errorResponse(err, response.message));
};

export default errorHandler;
