import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import { GAME_ACTIONS } from './constants/gameActions.js';

class GameHistory extends Model {}
GameHistory.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        action: {
            type: DataTypes.ENUM(GAME_ACTIONS.PLAY_CARD, GAME_ACTIONS.DRAW_CARD,
                GAME_ACTIONS.SAY_UNO, GAME_ACTIONS.ACCUSATION, GAME_ACTIONS.WINNER),
            allowNull: false,
        },
        details: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        turnNumber: {
            type: DataTypes.INTEGER,
            allowNull: false,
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
            allowNull: false,
            references: {
                model: 'Player',
                key: 'id',
            },
        }
    },
    {
        sequelize,
        modelName: 'GameHistory',
        tableName: 'GameHistory' 
    }
);

export default GameHistory;