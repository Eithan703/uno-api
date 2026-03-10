import Either from '../utils/either.js';

export const createApiMetricService = (apiMetricRepository) => {
    
    const trackMetric = async (data) => {
        const { endpointAccess, requestMethod, statusCode, responseTimeMs, userId } = data;
        let existingMetric;

        const result = await Either.chain(
            async () => {
                const metric = await apiMetricRepository.findMetric(endpointAccess, requestMethod, statusCode);
                return Either.right(metric); 
            },
            async (metricResult) => {
                existingMetric = metricResult;

                if (!existingMetric) {
                    const newMetricData = {
                        endpointAccess,
                        requestMethod,
                        statusCode,
                        responseTime: {
                            avg: responseTimeMs,
                            min: responseTimeMs,
                            max: responseTimeMs
                        },
                        userId: userId || null
                    };
                    const created = await apiMetricRepository.create(newMetricData);
                    return created ? Either.right() : Either.left({ message: 'Error creating metric', statusCode: 500 });
                }
                const currentTimes = typeof existingMetric.responseTime === 'string' 
                    ? JSON.parse(existingMetric.responseTime) 
                    : existingMetric.responseTime;
                
                const currentCount = existingMetric.requestCount;
                const newCount = currentCount + 1;
                
                const newAvg = ((currentTimes.avg * currentCount) + responseTimeMs) / newCount;
                
                const newMin = Math.min(currentTimes.min, responseTimeMs);
                const newMax = Math.max(currentTimes.max, responseTimeMs);

                const updateData = {
                    requestCount: newCount,
                    responseTime: {
                        avg: Number(newAvg.toFixed(2)), 
                        min: newMin,
                        max: newMax
                    },
                    userId: userId || null
                };

                const updated = await apiMetricRepository.updateById(existingMetric.id, updateData);
                return updated ? Either.right() : Either.left({ message: 'Error updating metric', statusCode: 500 });
            }
        );

        return result;
    }

    const getRequestsStats = async () => {
        const metrics = await apiMetricRepository.getAllMetrics();
        const stats = metrics.reduce((acc, metric) => {
            acc.total_requests += metric.requestCount;

            const endpoint = metric.endpointAccess;
            const method = metric.requestMethod;

            acc.breakdown[endpoint] ??= {};
            acc.breakdown[endpoint][method] ??= 0;
            
            acc.breakdown[endpoint][method] += metric.requestCount;

            return acc;
        }, { total_requests: 0, breakdown: {} }); 

        return Either.right(stats);
    };

    const getResponseTimesStats = async () => {
        const metrics = await apiMetricRepository.getAllMetrics();

        const rawResponseTimes = metrics.reduce((acc, metric) => {
            const endpoint = metric.endpointAccess;
            const times = typeof metric.responseTime === 'string' 
                ? JSON.parse(metric.responseTime) 
                : metric.responseTime;
            
            if (!acc[endpoint]) {
                acc[endpoint] = { 
                    avg: times.avg, 
                    min: times.min, 
                    max: times.max, 
                    _totalCount: metric.requestCount 
                };
            } else {
                const current = acc[endpoint];
                current.min = Math.min(current.min, times.min);
                current.max = Math.max(current.max, times.max);
                
                const totalReqs = current._totalCount + metric.requestCount;
                current.avg = Number((((current.avg * current._totalCount) + (times.avg * metric.requestCount)) / totalReqs).toFixed(2));
                current._totalCount = totalReqs;
            }

            return acc;
        }, {});

        const finalResponseTimes = Object.keys(rawResponseTimes).reduce((acc, endpoint) => {
            const { _totalCount, ...cleanStats } = rawResponseTimes[endpoint];
            acc[endpoint] = cleanStats;
            return acc;
        }, {});

        return Either.right(finalResponseTimes); 
    };

    const getStatusCodesStats = async () => {
        const metrics = await apiMetricRepository.getAllMetrics();

        const statusCodes = metrics.reduce((acc, metric) => {
            const status = metric.statusCode.toString();
            
            acc[status] ??= 0;
            acc[status] += metric.requestCount;

            return acc;
        }, {});

        return Either.right(statusCodes);
    };

    const getPopularEndpointsStats = async () => {
        const metrics = await apiMetricRepository.getAllMetrics();
        
        if (metrics.length === 0) {
            return Either.right({ most_popular: "N/A", request_count: 0 });
        }

        const endpointCounts = metrics.reduce((acc, metric) => {
            const endpoint = metric.endpointAccess;
            acc[endpoint] ??= 0;
            acc[endpoint] += metric.requestCount;
            
            return acc;
        }, {});

        const popularStats = Object.entries(endpointCounts).reduce(
            (maxResult, [endpoint, count]) => {
                return count > maxResult.request_count
                    ? { most_popular: endpoint, request_count: count }
                    : maxResult;
            },
            { most_popular: "", request_count: 0 }
        );
        return Either.right(popularStats);
    };

    return { trackMetric, getRequestsStats, getResponseTimesStats, getStatusCodesStats, getPopularEndpointsStats };
}