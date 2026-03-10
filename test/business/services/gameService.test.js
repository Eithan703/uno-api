import { createGameService } from '../../../src/business/services/gameService.js';
import { GAME_STATUS } from '../../../src/data/models/constants/gameStatus.js';
import { jest } from '@jest/globals';
import { USER_STATUS } from '../../../src/data/models/constants/userStatus.js';
import Either from '../../../src/business/utils/either.js';

describe('gameService tests', () => {
    let mockGameRepository;
    let mockPlayerService;
    let mockUserService;
    let mockCardService;
    let mockGameHistoryService;
    let gameService;

    beforeEach(() => {
        mockGameRepository = {
            getById: jest.fn(),
            create: jest.fn(),
            updateById: jest.fn(),
            deleteById: jest.fn(),
            getGameWithPlayers: jest.fn(),
            getGameWithPlayersAndHands: jest.fn()
        };
        mockPlayerService = {
            create: jest.fn(),
            setReady: jest.fn(),
            deleteById: jest.fn(),
            setOwner: jest.fn(),
            getPlayerWithScore: jest.fn(),
            getPlayersWithCards: jest.fn(),
            getPlayerWithCards: jest.fn(),
            sayUno: jest.fn(),
            checkIfCanPlay: jest.fn(),
            getById: jest.fn()
        };
        mockUserService = {
            getUserProfileById: jest.fn(),
            setStatus: jest.fn()
        };
        mockCardService = {
            generateDeck: jest.fn(),
            getTopDiscard: jest.fn(),
            getTopDeck: jest.fn(),
            dealCards: jest.fn(),
            dealOneCard: jest.fn(),
            findCardOnHand: jest.fn(),
            verifyMatch: jest.fn(),
            setOnDiscards: jest.fn()
        };
        mockGameHistoryService = {
            create: jest.fn(),
            getLastPlayerAction: jest.fn(),
            getGameHistory: jest.fn(),
            checkFirstAction: jest.fn(),
        };

        gameService = createGameService(mockGameRepository, mockPlayerService,
            mockUserService, mockCardService, mockGameHistoryService
        );
    });

    test('Create new game', async () => {
        const userId = 123;
        const data = {
            name: 'Game test',
            rules: 'Test rules',
            maxPlayers: 4,
        } 
        const newGameMock = {
            id: 1, 
            name: 'Game test',
            rules: 'Test rules',
            status: GAME_STATUS.WAITING,
            maxPlayers: 4,
        };
        const playerMock = {
            id: 1234
        }

        mockGameRepository.create.mockResolvedValue(newGameMock); 
        mockPlayerService.create.mockResolvedValue(Either.right(playerMock)); 
        mockCardService.generateDeck.mockResolvedValue(Either.right(true));
        mockUserService.setStatus.mockResolvedValue(Either.right(true));
        mockPlayerService.setOwner.mockResolvedValue(Either.right(true));

        const result = await gameService.create(data, userId);
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(newGameMock);
    });

    test('It should throw a "not found" error.', async () => {
        mockGameRepository.getById.mockResolvedValue(null);
        const result = await gameService.getById(1243);
        expect(result.value).toEqual({ 
            message: 'Game not found', 
            statusCode: 404 
        });
    });

    test('Get Game status', async () => {
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
        }
        mockGameRepository.getById.mockResolvedValue(game);
        const result = await gameService.getById(22);
        expect(result.value).toMatchObject(game);
    });

    test('Update game', async () => {
        const gameUpdatedMock = {
            id: 1, 
            name: 'Game test updated',
            rules: 'Test rules updated',
            maxPlayers: 5, 
        };

        mockGameRepository.updateById.mockResolvedValue(gameUpdatedMock);

        const result = await gameService.updateById(gameUpdatedMock);
        expect(result.value).toMatchObject(gameUpdatedMock);
    });

    test('Delete game', async () => {
        mockGameRepository.deleteById.mockResolvedValue(true);
        const result = await gameService.deleteById(1);
        
        expect(result.isSuccess).toBe(true);
    });

    test('Join a Game', async() => {
        const user = {
            id: 99,
            status: USER_STATUS.ONLINE
        }
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 },
            { id: 2, name: 'Jugador2', userId: 26 }
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock
        }
        mockGameRepository.getGameWithPlayers.mockResolvedValue(game);
        mockUserService.getUserProfileById.mockResolvedValue(Either.right(user));
        mockPlayerService.create.mockResolvedValue(Either.right(user));
        mockUserService.setStatus.mockResolvedValue(Either.right(user));
        mockGameRepository.updateById.mockResolvedValue(true);

        const result = await gameService.addPlayer(user.id, game.id);
        
        expect(result.isSuccess).toBe(true); 
        expect(result.value.message).toBe('User joined the game successfully')
    });

    test('Start Game', async() => {
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 , isReady: false},
            { id: 2, name: 'Jugador2', userId: 26 , isReady: true}
        ];
        const playersAllReady = [
            { id: 1, name: 'Eithan', userId: 45 , isReady: true},
            { id: 2, name: 'Jugador2', userId: 26 , isReady: true}
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock
        }

        const gameReady = { ...game, players: playersAllReady };

        mockGameRepository.getGameWithPlayers
            .mockResolvedValueOnce(game)
            .mockResolvedValueOnce(gameReady);
            
        mockPlayerService.setReady.mockResolvedValue(Either.right(true));
        mockUserService.setStatus.mockResolvedValue(Either.right(true));
        mockGameRepository.updateById.mockResolvedValue(true);

        const result = await gameService.startGame(45, game.id);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Game started successfully');
    });

    test('Quit Game', async() => {
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 , isReady: false},
            { id: 2, name: 'Jugador2', userId: 26 , isReady: true}
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValueOnce(game);
        mockPlayerService.deleteById.mockResolvedValue(Either.right(true));
        mockUserService.setStatus.mockResolvedValue(Either.right(true));
        mockGameRepository.updateById.mockResolvedValue(true);

        const result = await gameService.quitGame(45, game.id);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('User left the game successfully');
    });

    test('Game successfully completed', async() => {
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 , isHost: true},
            { id: 2, name: 'Jugador2', userId: 26 , isHost: false}
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValueOnce(game);
        mockUserService.setStatus.mockResolvedValue(Either.right(true));
        mockGameRepository.updateById.mockResolvedValue(true);

        const result = await gameService.endGame(45, game.id);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Game ended successfully');
    });

    test('No found players by game', async() => {
        const playersMock = [];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValueOnce(game);

        const result = await gameService.getGameWithPlayers(22);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Players not found');
    });

    test('Find current appointment', async() => {
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 , isHost: true},
            { id: 2, name: 'Jugador2', userId: 26 , isHost: false}
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock,
            currentPlayerIndex: 0,
            turnOrder: [2,1]
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValueOnce(game);

        const result = await gameService.getCurrentAppointment(22);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(playersMock[1]);
    });

    test('Player with score by game', async () => {
        const playersMock = [
            { id: 1, name: 'Eithan', userId: 45 , isHost: true},
            { id: 2, name: 'Jugador2', userId: 26 , isHost: false}
        ];
        const game = {
            id: 22,
            maxPlayers: 4,
            status: GAME_STATUS.WAITING,
            players: playersMock,
            currentPlayerIndex: 0,
            turnOrder: [2,1]
        };

        const player1WithScore = { ...playersMock[0], score: 100 }; 
        const player2WithScore = { ...playersMock[1], score: 50 };

        mockGameRepository.getGameWithPlayers.mockResolvedValue(game);
        mockPlayerService.getPlayerWithScore
            .mockResolvedValueOnce(Either.right(player1WithScore)) 
            .mockResolvedValueOnce(Either.right(player2WithScore));

        const result = await gameService.getPlayersScore(game.id);

        expect(result.isSuccess).toBe(true);
        expect(result.value).toHaveLength(2);
        expect(result.value).toEqual([player1WithScore, player2WithScore]);
    });

    test('addPlayer fails if user is already in a game/lobby', async () => {
        const busyUser = { 
            id: 1, 
            status: USER_STATUS.IN_GAME 
        };
        mockUserService.getUserProfileById.mockResolvedValue(Either.right(busyUser));

        const result = await gameService.addPlayer(1, 100);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('You are in a game now');
    });

    test('addPlayer fails if user is already inside the target game', async () => {
        const user = { 
            id: 99, 
            status: USER_STATUS.ONLINE 
        };
        const gameWithUser = {
            id: 22,
            players: [{ userId: 99, name: 'Eithan' }], 
            maxPlayers: 4,
            status: GAME_STATUS.WAITING
        };

        mockUserService.getUserProfileById.mockResolvedValue(Either.right(user));
        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameWithUser);

        const result = await gameService.addPlayer(99, 22);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('You are in this game now');
    });

    test('addPlayer fails if game is full', async () => {
        const user = { id: 50, status: USER_STATUS.ONLINE };
        const fullGame = {
            id: 22,
            players: [{ userId: 1 }, { userId: 2 }],
            maxPlayers: 2, 
            status: GAME_STATUS.WAITING
        };

        mockUserService.getUserProfileById.mockResolvedValue(Either.right(user));
        mockGameRepository.getGameWithPlayers.mockResolvedValue(fullGame);

        const result = await gameService.addPlayer(50, 22);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Game with no vacancies available');
    });

    test('addPlayer fails if game status is not WAITING', async () => {
        const user = {
            id: 60, 
            status: USER_STATUS.ONLINE 
        };
        const runningGame = {
            id: 22,
            players: [{ userId: 1 }, { userId: 2 }],
            maxPlayers: 4,
            status: GAME_STATUS.IN_GAME 
        };

        mockUserService.getUserProfileById.mockResolvedValue(Either.right(user));
        mockGameRepository.getGameWithPlayers.mockResolvedValue(runningGame);

        const result = await gameService.addPlayer(60, 22);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('This game is no longer accepting players.');
    });

    test('quitGame finalizes the game if the LAST player leaves', async () => {
        const gameWithOnePlayer = {
            id: 1,
            players: [{ id: 10, userId: 50 }],
            status: GAME_STATUS.WAITING
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameWithOnePlayer);
        mockPlayerService.deleteById.mockResolvedValue(Either.right(true));
        mockUserService.setStatus.mockResolvedValue(Either.right(true));
        mockGameRepository.updateById.mockResolvedValue(true);

        const result = await gameService.quitGame(50, 1);

        expect(result.isSuccess).toBe(true);
        expect(mockGameRepository.updateById).toHaveBeenCalledWith({ status: GAME_STATUS.FINALIZED }, 1);
    });

    test('getTopDiscardCard returns the card from cardService', async () => {
        const mockCard = { 
            id: 1, 
            color: 'RED', 
            value: '1' 
        };
        
        mockCardService.getTopDiscard.mockResolvedValue(Either.right(mockCard));

        const result = await gameService.getTopDiscardCard(123);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual(mockCard);
    });

    test('dealInitialCards formats and returns players hands successfully', async () => {
        const gameId = 1;
        const gameMock = { 
            id: 1, 
            status: GAME_STATUS.IN_GAME,
            players: [{ id: 10, name: 'Eithan' }] };
        const playersWithCardsMock = [{
            name: 'Eithan',
            hand: [{ color: 'RED', value: '5' }, 
                { color: 'BLUE', value: 'SKIP' }]
        }];

        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockCardService.dealCards.mockResolvedValue(Either.right(true));
        mockPlayerService.getPlayersWithCards.mockResolvedValue(Either.right(playersWithCardsMock));

        const result = await gameService.dealInitialCards(gameId, 7);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.players['Eithan']).toEqual(['RED 5', 'BLUE SKIP']);
    });

    test('playCard fails if it is not the user turn', async () => {
        const gameId = 1, userId = 99;
        const gameMock = { 
            id: 1, 
            turnOrder: [10, 20], 
            currentPlayerIndex: 0,
            status: GAME_STATUS.IN_GAME, 
            players: [{ id: 20, userId: 99, name: 'Player2' }]
        };

        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);

        const result = await gameService.playCard(gameId, userId, 'RED', '5');
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('It is not your turn');
        expect(result.value.statusCode).toBe(400);
    });

    test('playCard plays a card successfully and advances turn', async () => {
        const gameId = 1, userId = 99;
        const playerMock = { 
            id: 10, 
            userId: 99, 
            name: 'Eithan', 
            hand: [{}, {}] }; 
        const gameMock = { 
            id: 1, 
            turnOrder: [10, 20], 
            currentPlayerIndex: 0, 
            status: GAME_STATUS.IN_GAME,
            currentTurnNumber: 1, 
            players: [playerMock] 
        };
        const cardMock = { 
            id: 100, 
            color: 'RED', 
            value: '5' 
        };
        const nextPlayerMock = { name: 'Player2' };

        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockPlayerService.getPlayerWithCards.mockResolvedValue(Either.right(playerMock));
        mockCardService.findCardOnHand.mockResolvedValue(Either.right(cardMock));
        mockCardService.getTopDiscard.mockResolvedValue(Either.right({ color: 'RED', value: '3' }));
        mockCardService.verifyMatch.mockResolvedValue(Either.right(true));
        mockCardService.setOnDiscards.mockResolvedValue(Either.right(true));
        mockGameHistoryService.create.mockResolvedValue(Either.right(true));
        mockPlayerService.getById.mockResolvedValue(Either.right(nextPlayerMock));

        const result = await gameService.playCard(gameId, userId, 'RED', '5');
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Card played successfully.');
        expect(result.value.nextPlayer).toBe('Player2');
    });

    test('playCard detects winner when hand is empty', async () => {
        const gameId = 1, userId = 99;
        const playerMock = { 
            id: 10, 
            userId: 99, 
            name: 'Eithan', 
            hand: [{}] }; 
        const gameMock = { 
            id: 1, 
            turnOrder: [10, 20], 
            currentPlayerIndex: 0, 
            status: GAME_STATUS.IN_GAME,
            currentTurnNumber: 1, 
            players: [playerMock] 
        };
        const cardMock = { 
            id: 100, 
            color: 'RED', 
            value: '5' 
        };
        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockPlayerService.getPlayerWithCards.mockResolvedValue(Either.right(playerMock));
        mockCardService.findCardOnHand.mockResolvedValue(Either.right(cardMock));
        mockCardService.getTopDiscard.mockResolvedValue(Either.right({ color: 'RED', value: '3' }));
        mockCardService.verifyMatch.mockResolvedValue(Either.right());
        mockCardService.setOnDiscards.mockResolvedValue(Either.right());
        mockGameHistoryService.create.mockResolvedValue(Either.right());
        mockGameRepository.updateById.mockResolvedValue(true);
        mockGameHistoryService.checkFirstAction.mockResolvedValue(Either.right());
        
        mockPlayerService.getPlayerWithScore.mockResolvedValue(Either.right({ name: 'Eithan', score: 50 }));

        const result = await gameService.playCard(gameId, userId, 'RED', '5');
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toContain('won the game');
    });

    test('stealACard successful when player cannot play', async () => {
        const gameId = 1, userId = 99;
        const playerMock = { 
            id: 10, 
            userId: 99, 
            name: 'Eithan', 
            hand: [] 
        };
        const gameMock = { 
            id: 1, 
            turnOrder: [10], 
            status: GAME_STATUS.IN_GAME,
            currentPlayerIndex: 0, 
            players: [playerMock] 
        };
        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockPlayerService.getPlayerWithCards.mockResolvedValue(Either.right(playerMock));
        mockCardService.getTopDiscard.mockResolvedValue(Either.right({}));
        mockPlayerService.checkIfCanPlay.mockResolvedValue(Either.right(true));
        mockCardService.dealOneCard.mockResolvedValue(Either.right({ color: 'BLUE', value: 'DRAW TWO' }));
        mockGameHistoryService.checkFirstAction.mockResolvedValue(Either.right());
        mockGameHistoryService.create.mockResolvedValue(Either.right());

        const result = await gameService.stealACard(gameId, userId);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.cardDrawn).toBe('BLUE DRAW TWO');
    });

    test('passTurn fails if user has not drawn or played a card this turn', async () => {
        const gameId = 1, userId = 99;
        const playerMock = { 
            id: 10, 
            userId: 99 
        };
        const gameMock = { 
            id: 1, 
            turnOrder: [10], 
            currentPlayerIndex: 0, 
            currentTurnNumber: 5, 
            players: [playerMock] 
        };
        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockGameHistoryService.getLastPlayerAction.mockResolvedValue(Either.right({ turnNumber: 4 }));

        const result = await gameService.passTurn(gameId, userId);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.statusCode).toBe(400);
    });

    test('sayUno updates player successfully', async () => {
        const userId = 99;
        const mockGame = {
            id: 1,
            currentPlayerIndex: 0, 
            turnOrder: [10, 11] 
        };
        const playerMock = { 
            id: 10, 
            userId: 99, 
            name: 'Eithan' 
        };
        
        mockGameRepository.getGameWithPlayers.mockResolvedValue({...mockGame, 
            players: [playerMock] 
        });
        mockPlayerService.sayUno.mockResolvedValue(Either.right(true));

        const result = await gameService.sayUno(userId, mockGame.id);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Eithan said UNO successfully.');
    });

    test('accusePlayer penalizes player with 2 cards successfully', async () => {
        const gameId = 1, challengerId = 99, accusedId = 10;
        const accusedMock = { 
            id: 10, 
            userId: 50, 
            name: 'Player2', 
            hand: [{}] }; 
        const gameMock = { 
            id: 1, 
            currentTurnNumber: 5, 
            turnOrder: [10, 20], 
            currentPlayerIndex: 0, 
            players: [{ userId: 50 }] };
        
        mockPlayerService.getPlayerWithCards.mockResolvedValue(Either.right(accusedMock));
        mockGameRepository.getGameWithPlayers.mockResolvedValue(gameMock);
        mockGameHistoryService.getLastPlayerAction.mockResolvedValue(Either.right({ turnOrder: 4 }));
        mockCardService.dealCards.mockResolvedValue(Either.right(true));
        mockPlayerService.getById.mockResolvedValue(Either.right({ name: 'NextPlayer' }));

        const result = await gameService.accusePlayer(challengerId, accusedId, gameId);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toContain('forgot to say UNO');
    });
});