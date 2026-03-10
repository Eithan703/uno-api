import 'dotenv/config'; 
import app from './app.js';
import db from './data/config/database.js';
import { createServer } from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT ;
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: '*' }
});
const connectedPlayers = new Map();

io.on('connection', (socket) => {
    console.log(`Client connected. Socket ID: ${socket.id}`);
    socket.on('game_action', (data) => {
        if (data.action === 'join') {
            const newPlayer = data.playerName;
            
            connectedPlayers.set(socket.id, newPlayer);
            const playersList = Array.from(connectedPlayers.values());

            const responseJSON = {
                message: `${newPlayer} has joined the game.`,
                players: playersList
            };
            io.emit('game_update', responseJSON);
        }
    });

    socket.on('disconnect', () => {
        const playerName = connectedPlayers.get(socket.id);
        if (playerName) {
            connectedPlayers.delete(socket.id);
            io.emit('game_update', {
                message: `${playerName} left the game.`,
                players: Array.from(connectedPlayers.values())
            });
        }
        console.log(`The client ${socket.id} has disconnected.`);
    });
});

const startServer = async () => {
    try{
        await db.authenticate();
        await db.sync({force: false});

        httpServer.listen(PORT, () => {
        console.log(`Server on http://localhost:${PORT}`);
        });
    }catch (error){
        console.error('Oh no' + error);
    }
}

startServer();