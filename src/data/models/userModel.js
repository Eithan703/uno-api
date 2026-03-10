import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';
import { USER_STATUS } from './constants/userStatus.js';

class User extends Model {}
User.init(
    {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    username:{
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    age:{
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    email:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    password:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM(USER_STATUS.ONLINE, USER_STATUS.IN_GAME,
             USER_STATUS.OFFLINE, USER_STATUS.IN_LOBBY),
        defaultValue: USER_STATUS.OFFLINE,
        allowNull: false
    },
    },
    {
        sequelize,
        modelName: 'User',
        tableName: 'User'
    }
);

export default User;