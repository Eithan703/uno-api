import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js';

class Blacklist extends Model {}

Blacklist.init({
    token: {
        type: DataTypes.TEXT,
        allowNull: false
    }
}, {
    sequelize,
    modelName: 'Blacklist',
    tableName: 'Blacklist',
    timestamps: true 
});

export default Blacklist;