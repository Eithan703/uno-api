import { Router } from 'express';
import { apiMetricController } from '../../data/config/container.js';

const router = Router();

router.get('/stats/requests', apiMetricController.getRequests);
router.get('/stats/response-times', apiMetricController.getResponseTimes);
router.get('/stats/status-codes', apiMetricController.getStatusCodes);
router.get('/stats/popular-endpoints', apiMetricController.getPopularEndpoints);

export default  router;