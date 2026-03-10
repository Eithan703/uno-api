import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Player extends Model {}
Player.init(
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
    age:{
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    email:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    isHost: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, 
        allowNull: false
    },
    isReady: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, 
        allowNull: false
    },
    saidUno: {
        type: DataTypes.BOOLEAN,
        defaultValue: false, 
        allowNull: false
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'User',
            key: 'id',
        },
    },
    gameId: {
        type: DataTypes.UUID,
        allowNull: true, 
        references: {
            model: 'Game',
            key: 'id'
        }
    }
    },
    {
        sequelize,
        modelName: 'Player',
        tableName: 'Player'
    }
);

export default Player;