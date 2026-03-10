export const createApiMetricController = (apiMetricService) => {
    
    const getRequests = async (req, res) => {
        const result = await apiMetricService.getRequestsStats();
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => res.status(200).json(data)
        );
    };

    const getResponseTimes = async (req, res) => {
        const result = await apiMetricService.getResponseTimesStats();
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => res.status(200).json(data)
        );
    };

    const getStatusCodes = async (req, res) => {
        const result = await apiMetricService.getStatusCodesStats();
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => res.status(200).json(data)
        );
    };

    const getPopularEndpoints = async (req, res) => {
        const result = await apiMetricService.getPopularEndpointsStats();
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => res.status(200).json(data)
        );
    };

    return { 
        getRequests, getResponseTimes, getStatusCodes, getPopularEndpoints 
    };
};