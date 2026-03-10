import { Router } from 'express';
import { scoreController } from '../../data/config/container.js';
import middleware from '../middlewares/auth.js';
import scoreMiddleware from '../middlewares/scoreRequest.js';

const router = Router();

router.post('/score', middleware.validateNotEmpty, scoreMiddleware.validateScore, scoreController.createScore)
router.get('/score/:id', middleware.validateId, scoreController.findScorebyID)
router.delete('/score/:id', middleware.validateId, scoreController.deleteScorebyID)
router.put('/score/:id', middleware.validateId, scoreController.updateScorebyID)

export default router;