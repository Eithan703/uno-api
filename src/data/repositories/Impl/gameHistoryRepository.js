import IGameHistoryRepository from '../IGameHistoryRepository.js';
import { GAME_ACTIONS } from '../../models/constants/gameActions.js';
import { Op } from 'sequelize';

class GameHistoryRepository extends IGameHistoryRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async create(data){
    const newGameHistory = await this.model.create({
            action: data.action,
            details: data.details,
            turnNumber: data.turnNumber,
            gameId: data.gameId,
            playerId: data.playerId
        });
    return newGameHistory;
  }

  async getGameHistory (gameId) { 
    return await this.model.findAll({
      where: {
        gameId: gameId
      },
      order: [['updatedAt', 'DESC']] 
    });
  }

  async getPlayerActions (playerId) { 
    return await this.model.findAll({
      where: {
        playerId: playerId
      },
      order: [['updatedAt', 'DESC']] 
    });
  }

  async getLastPlayerAction (playerId) { 
    return await this.model.findOne({
      where: {
        playerId: playerId,
        action: {
          [Op.notIn]: [GAME_ACTIONS.ACCUSATION, GAME_ACTIONS.SAY_UNO]
        }
      },
      order: [['updatedAt', 'DESC']] 
    });
  }

}

export default GameHistoryRepository;