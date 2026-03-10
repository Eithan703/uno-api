export const createCacheMiddleware = (config) => {
    const cache = {};

    return (req, res, next) => {
        if (req.method !== 'GET') {
            return next();
        }

        const key = `${req.method}_${req.originalUrl}`;
        const now = Date.now();

        if (cache[key]) {
            if (now < cache[key].expiry) {
                console.log(`Serving from memory: ${key}`);
                
                cache[key].lastAccess = now;
                cache[key].expiry = now + config.maxAge;
                
                return res.json(cache[key].data);
            } else {
                console.log(`The data has expired.: ${key}`);
                delete cache[key];
            }
        }

        const originalJson = res.json;
        
        res.json = function (body) {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                
                let activeKeys = Object.keys(cache);
                activeKeys.filter(k => now > cache[k].expiry).forEach(expiredKey => {
                    delete cache[expiredKey];
                });

                activeKeys = Object.keys(cache);

                if (activeKeys.length >= config.max && !cache[key]) {
                    const oldestKey = activeKeys.reduce((oldest, current) => {
                        return cache[current].lastAccess < cache[oldest].lastAccess ? current : oldest;
                    }, activeKeys[0]);

                    console.log(`Limit reached (${config.max}). Deleting the least used: ${oldestKey}`);
                    delete cache[oldestKey];
                }

                cache[key] = {
                    data: body,
                    expiry: now + config.maxAge,
                    lastAccess: now
                };
                console.log(`Saved in memory: ${key}`);
            }
            return originalJson.call(this, body);
        };
        next();
    };
};