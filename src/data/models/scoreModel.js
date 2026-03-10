import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Score extends Model {}
Score.init(
    {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    playerId:{
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Player',
            key: 'id',
        },
    },
    gameId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'Game', 
            key: 'id',
        },
    },
    score:{
        type: DataTypes.INTEGER,
        allowNull: false,
    }
    },
    {
        sequelize,
        modelName: 'Score',
        tableName: 'Score'
    }
);

export default Score;