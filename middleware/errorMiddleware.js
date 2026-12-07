import logger from "../config/logger.js";

const errorMiddleware = (err, req, res, next) => {
    logger.error({
        message: err.message,
        method: req.method,
        url: req.originalUrl,
        stack: err.stack
    });

    res.status(err.statusCode || 500).json({
        message: err.message || "Internal Server Error"
    });
};

export default errorMiddleware;