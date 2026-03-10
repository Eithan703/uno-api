import app from '../../src/app.js';
import dataBase from '../../src/data/config/database.js'; 
import http from 'http';

const PORT = 4001; 
const BASE_URL = `http://localhost:${PORT}/api/v1`;
let server;

beforeAll(async () => {
    await dataBase.sync({ force: true }); 
    server = http.createServer(app);
    await new Promise(resolve => server.listen(PORT, resolve));
});

afterAll(async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    await dataBase.close();
    await new Promise(resolve => server.close(resolve));
});

describe('E2E: TEST', () => {

    let tokenUser1;
    let tokenUser2;
    let currentGameId;
    
    test('1. User registration and login', async () => {
        
        const registerResponse = await fetch(`${BASE_URL}/user/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: 'EithanE2E', 
                age: 18,
                email: 'eithan@test.com', 
                password: 'password123' 
            })
        });
        
        expect(registerResponse.status).toBe(201); 

        const loginResponse = await fetch(`${BASE_URL}/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: 'EithanE2E', 
                password: 'password123' 
            })
        });

        const loginData = await loginResponse.json();
        expect(loginResponse.status).toBe(200);
        expect(loginData).toHaveProperty('access_token');
        expect(typeof loginData.access_token).toBe('string');

        tokenUser1 = loginData.access_token;
    });

    test('2. Create a game and join a second player', async () => {
        await fetch(`${BASE_URL}/user/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: 'RivalE2E', 
                age: 20, 
                email: 'rival@test.com', 
                password: 'password123' 
            })
        });
        const loginRival = await fetch(`${BASE_URL}/user/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: 'RivalE2E', 
                password: 'password123' 
            })
        });
        tokenUser2 = (await loginRival.json()).access_token;

        const createGameRes = await fetch(`${BASE_URL}/game`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name: "Example Game",
                access_token: tokenUser1,
                rules: "Some rules for the game...",
                maxPlayers: 3
            })
        });
        const gameData = await createGameRes.json();
        expect(createGameRes.status).toBe(201); 
        
        currentGameId = gameData.game_id; 

        const joinGameRes = await fetch(`${BASE_URL}/game/add_player`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                game_id: currentGameId,
                access_token: tokenUser2
            })
        });
        expect(joinGameRes.status).toBe(200);
    });

    test('3. Start the game correctly', async () => {
        const startRes = await fetch(`${BASE_URL}/game/start_game`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                game_id: currentGameId,
                access_token: tokenUser1
            })
        });
        
        expect(startRes.status).toBe(202); 

        const start2Res = await fetch(`${BASE_URL}/game/start_game`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                game_id: currentGameId,
                access_token: tokenUser2
            })
        });
        
        expect(start2Res.status).toBe(200); 
    });

    test('4. See the initial discard card and the players hand', async () => {
        const discardRes = await fetch(`${BASE_URL}/game/top_discard/${currentGameId}`);
        expect(discardRes.status).toBe(200);
        
        const discardData = await discardRes.json();

        expect(discardData.top_card).toHaveProperty('color');
        expect(discardData.top_card).toHaveProperty('value');

        const handRes = await fetch(`${BASE_URL}/game/${currentGameId}/hand_player`, {
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                access_token: tokenUser1 
            })
        });

        expect(handRes.status).toBe(200);
    });

    test('5. Check history and block an invalid play', async () => {
        const historyRes = await fetch(`${BASE_URL}/game/${currentGameId}/history`);
        expect(historyRes.status).toBe(200);

        const cheatRes = await fetch(`${BASE_URL}/game/${currentGameId}/play_card`, {
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                access_token: tokenUser1,
                cardPlayed: {
                    color: "NEON",    
                    value: "99",       
                    declaredColor: null
                }
            })
        });
        expect([400, 404]).toContain(cheatRes.status);
    });
});