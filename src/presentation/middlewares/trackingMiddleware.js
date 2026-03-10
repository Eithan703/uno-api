export const trackingMiddleware = (apiMetricService) => {
    return (req, res, next) => {
        const startTimestamp = Date.now();

        res.on('finish', async () => {
            const responseTimeMs = Date.now() - startTimestamp;
            const endpointAccess = req.route ? (req.baseUrl + req.route.path) : req.path;
            
            const metricData = {
                endpointAccess: endpointAccess,
                requestMethod: req.method,
                statusCode: res.statusCode, 
                responseTimeMs: responseTimeMs,
                userId: req.user?.id || req.userId || null 
            };
            apiMetricService.trackMetric(metricData)
                .then(monad => monad.fold(
                    (error) => console.error('[Tracking Error]', error), 
                    () => {}
                ));
        });
        next();
    };
};