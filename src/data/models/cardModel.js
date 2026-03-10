import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import { CARD_STATUS } from './constants/cardStatus.js';

class Card extends Model {}
Card.init(
    {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    color:{
        type: DataTypes.STRING,
        allowNull: false,

    },
    value:{
        type: DataTypes.STRING,
    },
    status: {
      type: DataTypes.ENUM(CARD_STATUS.DECK, CARD_STATUS.HAND, CARD_STATUS.DISCARD), 
      defaultValue: CARD_STATUS.DECK, 
      allowNull: false
    },
    gameId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Game', 
        key: 'id',
      },
    },
    playerId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Player', 
        key: 'id',
      },
    },
    },
    {
        sequelize,
        modelName: 'Card',
        tableName: 'Card'
    }
);

export default Card;