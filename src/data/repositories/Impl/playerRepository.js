import IPlayerRepository from '../IPlayerRepository.js';

class playerRepository extends IPlayerRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async getById(id) {
    return await this.model.findByPk(id);
  }

  async getByUserId(id) {
    return await this.model.findOne({
      where: {
        userId: id
      }
    });
  }

  async getPlayerWithCards(id){
    return await this.model.findByPk(id, {
        attributes: ['id', 'name', 'userId'], 
        include: [{
            association: 'hand', 
            attributes: ['id', 'color', 'value'],
            where: {
                status: 'Hand' 
            },
            required: false
        }]
    });
  }

  async getPlayerWithScore(id){
    return await this.model.findByPk(id, {
        include: 'score' 
    });
  }

  async create(data) {
    const newPlayer = await this.model.create({
            name: data.username,
            age: data.age,
            email: data.email,
            userId: data.id,
            gameId: data.gameId
        });
    return newPlayer;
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

export default playerRepository;