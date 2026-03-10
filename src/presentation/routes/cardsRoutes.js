import { Router } from 'express';
import { cardsController } from '../../data/config/container.js';
import middleware from '../middlewares/auth.js';
import cardMiddleware from '../middlewares/cardsRequest.js';

const router = Router();

router.post('/cards', middleware.validateNotEmpty, cardMiddleware.validateCard, cardsController.createCard)
router.get('/cards/:id', middleware.validateId, cardsController.findCardByID)
router.delete('/cards/:id', middleware.validateId, cardsController.deleteCardbyID)
router.put('/cards/:id', middleware.validateId, cardsController.updateCardbyID)

export default router;