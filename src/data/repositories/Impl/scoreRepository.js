import IScoreRepository from '../IScoreRepository.js';

class ScoreRepository extends IScoreRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async getById(id) {
    return await this.model.findByPk(id);
  }

  async create(data) {
    const newScore = await this.model.create({
            playerId: data.playerId,
            gameId: data.gameId,
            score: 0
    }).catch((error) => {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return null; 
        }
        return null; 
    });
    return newScore;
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
}

export default ScoreRepository;