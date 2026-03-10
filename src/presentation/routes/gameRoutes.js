import { Router } from 'express';
import { gameController } from '../../data/config/container.js';
import middleware from '../middlewares/auth.js';
import gameMiddleware from '../middlewares/gameRequest.js';
import { createCacheMiddleware } from '../middlewares/cacheMiddleware.js';

const router = Router();

const gameCache = createCacheMiddleware({
    max: 3,
    maxAge: 10000 
});

router.post('/game', middleware.validateNotEmpty, 
    middleware.authenticateToken, gameMiddleware.validateGame, 
    gameController.createGame);

router.post('/game/start_game', middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.startGame);

router.post('/game/quit_game', middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.quitGame);

router.post('/game/end_game', middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.endGame);

router.post('/game/add_player', middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.addPlayer);

router.post('/game/deal_cards/:id', middleware.validateNotEmpty, 
    gameController.dealInitialCards);

router.post('/game/:id/say_uno', middleware.validateId, middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.sayUno);

router.post('/game/:id/accuse_player', middleware.validateId, middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.accusePlayer);

router.post('/game/:id/pass_turn', middleware.validateId, middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.passTurn);
    
router.get('/game/:id', middleware.validateId, 
    gameController.findGamebyID) 

router.get('/game/:id/details', gameCache, middleware.validateId,  
    gameController.getGameDetails)

router.get('/game/players/:id', gameCache, middleware.validateId, 
    gameController.findPlayersGamebyID)

router.post('/game/:id/hand_player', middleware.validateId, middleware.validateNotEmpty, 
    middleware.authenticateToken, gameController.getHandOnPlayer)

router.get('/game/:id/history', gameCache, middleware.validateId, 
    gameController.getGameHistory)

router.get('/game/top_discard/:id', middleware.validateId, 
    gameController.getTopDiscardCard)

router.get('/game/current_appointment/:id', middleware.validateId, 
    gameController.getCurrentAppointment)

router.get('/game/players_score/:id', gameCache, middleware.validateId, 
    gameController.getPlayersScore)

router.delete('/game/:id', middleware.validateId, 
    gameController.deleteGamebyID)

router.put('/game/:id', middleware.validateId, gameController.updateGamebyID)

router.put('/game/:id/play_card', middleware.validateId, 
    middleware.authenticateToken, gameController.playCard)

router.put('/game/:id/steal_card', middleware.validateId, 
    middleware.authenticateToken, gameController.stealACard)

router.patch('/game/:id', middleware.validateId, 
    middleware.validateNotEmpty, gameController.updateGamebyID)

export default router;