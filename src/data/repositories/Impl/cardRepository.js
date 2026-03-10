import ICardRepository from '../ICardRepository.js';
import { CARD_STATUS } from '../../models/constants/cardStatus.js';

class cardRepository extends ICardRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async getById(id) {
    return await this.model.findByPk(id);
  }

  async create(data) {
    const newCard = await this.model.create(data).catch((error) => {
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return null; 
        }
        return null; 
    });
    return newCard;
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

  async getTopDiscard(gameId){
    return await this.model.findOne({
        where: {
            gameId: gameId,
            status: CARD_STATUS.DISCARD
        },
        order: [['updatedAt', 'DESC']] 
    });
  }

  async getTopDeck(gameId){
    return await this.model.findOne({
        where: {
          gameId: gameId,
          status: CARD_STATUS.DECK 
        },
        order: this.model.sequelize.random()
    });
  }

  async recycleDiscards (gameId, topDiscardId) {
    const cards = await this.model.update(
        { 
          status: CARD_STATUS.DECK, 
          playerId: null 
        },
        { 
          where: { 
            gameId: gameId, 
            status: CARD_STATUS.DISCARD,
            id: { [Op.ne]: topDiscardId } 
          } 
        }
    );
    await this.model.update(
        { 
          color: CARD_COLORS.SPECIAL 
        },
        {
          where: {
            gameId: gameId,
            status: CARD_STATUS.DECK, 
            value: { 
                [Op.in]: [SPECIAL_VALUES.WILD, SPECIAL_VALUES.WILD_DRAW_FOUR] 
            }
          }
        }
    );
    return cards;
  }

  async createMany(cardsData) {
    return await this.model.bulkCreate(cardsData);
  }
}

export default cardRepository;