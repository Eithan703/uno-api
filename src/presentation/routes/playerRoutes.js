import { Router } from 'express';
import { playerController } from '../../data/config/container.js';
import middleware from '../middlewares/auth.js';
import playerMiddleware from '../middlewares/playerRequest.js';

const router = Router();

router.post('/player', middleware.validateNotEmpty, playerMiddleware.validatePlayer, middleware.authenticateToken, playerController.createPlayer)
router.get('/player/:id', middleware.validateId, playerController.findPlayerbyID)
router.delete('/player/:id', middleware.validateId, playerController.deletePlayerbyID)
router.put('/player/:id', middleware.validateId, playerController.updatePlayerbyID)

export default router;