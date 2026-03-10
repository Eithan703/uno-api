import { Sequelize } from 'sequelize';
import 'dotenv/config';

const isTestEnvironment = process.env.NODE_ENV === 'test';
const DB_NAME = isTestEnvironment ? process.env.DB_TEST_NAME : process.env.DB_NAME;

const dataBase = new Sequelize(
    DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: isTestEnvironment ? false : true
    }
)

export default dataBase;