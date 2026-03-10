import { Game, Player, User, Card, Score , GameHistory} from '../models/index.js'
import Blacklist from '../models/tokens/blackListModel.js';
import ApiMetric from '../models/APIMetricModel.js';

import PlayerRepository from '../repositories/Impl/playerRepository.js';
import ScoreRepository from '../repositories/Impl/scoreRepository.js';
import GameRepository from '../repositories/Impl/gameRepository.js';
import CardRepository from '../repositories/Impl/cardRepository.js';
import UserRepository from '../repositories/Impl/userRepository.js';
import GameHistoryRepository from '../repositories/Impl/gameHistoryRepository.js';
import BlackListRepository from '../repositories/Impl/blackListRepository.js';
import APIMetricRepository from '../repositories/Impl/APIMetricRepository.js'

import { createPlayerService } from '../../business/services/playerService.js';
import { createScoreService } from '../../business/services/scoreService.js';
import { createGameService } from '../../business/services/gameService.js';
import { createCardService } from '../../business/services/cardService.js';
import { createUserService } from '../../business/services/userService.js';
import { createGameHistoryService} from '../../business/services/gameHistoryService.js';
import { createBlackListService } from '../../business/services/blackListService.js';
import { createApiMetricService } from '../../business/services/APIMetricService.js'

import { createPlayerController } from '../../presentation/controllers/playerController.js';
import { createScoreController } from '../../presentation/controllers/scoreController.js';
import { createGameController } from '../../presentation/controllers/gameController.js';
import { createCardController } from '../../presentation/controllers/cardsController.js';
import { createUserController } from '../../presentation/controllers/userController.js';
import { createApiMetricController } from '../../presentation/controllers/apiMetricController.js'

import { trackingMiddleware } from '../../presentation/middlewares/trackingMiddleware.js'

// Repositories
const playerRepository = new PlayerRepository(Player);
const scoreRepository = new ScoreRepository(Score);
const gameRepository = new GameRepository(Game);
const cardRepository = new CardRepository(Card);
const userRepository = new UserRepository(User);
const gameHistoryRepository = new GameHistoryRepository(GameHistory);
const blackListRepository = new BlackListRepository(Blacklist);
const metricRepository = new APIMetricRepository(ApiMetric);

// Services
const scoreService = createScoreService(scoreRepository);
const cardService = createCardService(cardRepository);
const gameHistoryService = createGameHistoryService(gameHistoryRepository);
const blackListService = createBlackListService(blackListRepository);
const userService = createUserService(userRepository, blackListService);
const playerService = createPlayerService(playerRepository, scoreService, userService, cardService); 
const gameService = createGameService(gameRepository, playerService, userService, cardService, gameHistoryService); 
const metricService = createApiMetricService(metricRepository);

// Controllers

const scoreController = createScoreController(scoreService);
const playerController = createPlayerController(playerService);
const gameController = createGameController(gameService);
const cardsController = createCardController(cardService);
const userController = createUserController(userService);
const apiMetricController = createApiMetricController(metricService);

// Middleware
const trackingApiMiddleware = trackingMiddleware(metricService);

export { userController };
export { cardsController };
export { gameController };
export { playerController };
export { scoreController };
export { apiMetricController };
export { trackingApiMiddleware };