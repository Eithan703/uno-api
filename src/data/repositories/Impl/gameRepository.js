import IGameRepository from '../IGameRepository.js';
import { GAME_STATUS } from '../../models/constants/gameStatus.js';

class gameRepository extends IGameRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async getById(id) {
    return await this.model.findByPk(id);
  }

  async create(data) {
    const newGame = await this.model.create({
            name: data.name,
            rules: data.rules,
            status: GAME_STATUS.WAITING,
            maxPlayers: data.maxPlayers,
        });
    return newGame;
  }

  async updateById(data, ID) {
    return await this.model.update(data, {
        where: { id: ID } 
    });
  }

  async deleteById(id) {
    return await this.model.destroy({
        where: { id: id }
    });
  }

  async getGameWithPlayers(gameId) {
    return await this.model.findByPk(gameId, {
        include: 'players' 
    });
  }

  async getGameWithPlayersAndHands(gameId) {
    return await this.model.findOne({
      where: { id: gameId },
      include: [
        {
          association: 'players',
          attributes: ['id', 'name', 'userId', 'isHost'], 
          include: [
            {
              association: 'hand', 
              attributes: ['id', 'color', 'value'], 
              where: { status: 'Hand' },
              required: false 
            }
          ]
        }
      ]
    });
  }
}

export default gameRepository;