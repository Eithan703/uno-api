import logger from '../../data/config/logger.js'; 

const errorLogger = (err, req, res, next) => {
    const errorMessage = `${err.status || 500} - ${err.message} - 
    ${req.originalUrl} - ${req.method} - IP: ${req.ip}`;
    
    logger.error(errorMessage);

    if (err.stack) {
        logger.error(err.stack);
    }
    next(err);
};

export default errorLogger;