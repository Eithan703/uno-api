import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import { GAME_STATUS } from './constants/gameStatus.js';

class Game extends Model {}
Game.init(
    {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name:{
        type: DataTypes.STRING,
        allowNull: false,

    },
    rules:{
        type: DataTypes.STRING,
        allowNull: false,

    },
    status:{
        type: DataTypes.ENUM(GAME_STATUS.WAITING, 
            GAME_STATUS.IN_GAME, GAME_STATUS.FINALIZED),
        defaultValue: GAME_STATUS.WAITING,
        allowNull: false,
    },
    maxPlayers:{
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    currentPlayerIndex: { 
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
    },
    currentPlayerId: { 
        type: DataTypes.UUID,
        allowNull: true,
    },
    turnOrder: {  
        type: DataTypes.JSON,
        defaultValue: [],
        allowNull: false,
    },
    turnDirection: {
        type: DataTypes.INTEGER,
        defaultValue: 1, 
        allowNull: false,
    },
    currentTurnNumber: {
        type: DataTypes.INTEGER,
        defaultValue: 1, 
        allowNull: false,
    },
    },
    {
        sequelize,
        modelName: 'Game',
        tableName: 'Game'
    }
);

export default Game;