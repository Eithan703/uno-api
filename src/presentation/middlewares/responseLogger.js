import logger from '../../data/config/logger.js'; 

const responseLogger = (req, res, next) => {
    const originalJson = res.json;

    res.json = function (body) {
        
        if (res.statusCode >= 400) {
            const errorMessage = body.error || body.message || 
            JSON.stringify(body);
            logger.error(`[${req.method}] ${req.originalUrl} - Status: ${res.statusCode} - Error: ${errorMessage} - IP: ${req.ip}`);
        }
        return originalJson.call(this, body);
    };
    next(); 
};

export default responseLogger;