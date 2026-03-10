import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class ApiMetric extends Model {}
ApiMetric.init(
    {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    endpointAccess: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    requestMethod: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    statusCode: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    requestCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    responseTime: {
        type: DataTypes.JSON, 
        allowNull: false,
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: true,      
        defaultValue: null
    }
    }, 
    {
        sequelize,
        modelName: 'ApiMetric',
        tableName: 'ApiMetrics',
        timestamps: false 
    }
);

export default ApiMetric;