import { Sequelize } from 'sequelize';

describe('Database Connection Emulation Test', () => {
    let testDb;

    beforeAll(() => {
        testDb = new Sequelize('sqlite::memory:', {
            logging: false
        });
    });

    test('Should establish a connection successfully', async () => {
        try {
            await testDb.authenticate();
            console.log('Connection established in memory.');
        } catch (error) {
            throw new Error('Could not connect to the emulated database');
        }
    });

    test('Should close the connection successfully', async () => {
        await testDb.close();
        console.log('Connection closed.');

        await expect(testDb.authenticate())
            .rejects
            .toThrow(); 
    });
});