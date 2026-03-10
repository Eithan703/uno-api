import { createPlayerService } from '../../../src/business/services/playerService.js';
import { jest } from '@jest/globals';
import Either from '../../../src/business/utils/either.js';

describe('playerService tests', () => {
    let mockPlayerRepository;
    let mockScoreService;
    let mockUserService;
    let mockCardService
    let playerService;

    beforeEach(() => {
        mockPlayerRepository = {
            getById: jest.fn(),
            create: jest.fn(),
            updateById: jest.fn(),
            deleteById: jest.fn(),
            getByUserId: jest.fn(),       
            getPlayerWithCards: jest.fn(),
            getPlayerWithScore: jest.fn()
        };
        mockScoreService = {
            create: jest.fn()
        };
        mockUserService ={
            getUserProfileById: jest.fn()
        };
        mockCardService = {
            verifyMatch: jest.fn() 
        };

        playerService = createPlayerService(mockPlayerRepository, mockScoreService,
            mockUserService, mockCardService);
    });

    test('Create the player', async () => {
        const user = {
            id: 1,
            name: 'Eithan',
            age: 20,
            email: 'Eithan@gmail.com',
            gameId: 1 
        } 
        const newPlayerMock = {
            id: 1, 
            name: user.name,
            age: user.age,
            email: user.email,
            userId: user.id,
            gameId: user.gameId
        };
        const scoreMock = {
            id: 1,
            playerId: 1,
            gameId: 1,
            score: 0
        }

        mockUserService.getUserProfileById.mockResolvedValue(Either.right(user));
        mockPlayerRepository.create.mockResolvedValue(newPlayerMock);
        mockScoreService.create.mockResolvedValue(Either.right(scoreMock));

        const result = await playerService.create(user.id, user.gameId);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(newPlayerMock);
    });

    test('It should throw a "not found" error.', async () => {
        mockPlayerRepository.getById.mockResolvedValue(null);

        const result = await playerService.getById(1243);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ message: 'Player not found', statusCode: 404 });
    });

    test('Update player', async () => {
        const playerMock = {
            id: 1, 
            name: 'Eithan',
            age: 20,
            email: 'Eithan@gmail.com',
            userId: 1,
            gameId: 1 
        };
        const playerUpdatedMock = {
            id: 1, 
            name: 'Eithan Mendez Espinoza',
            age: 20,
            email: 'Eithan@gmail.com',
            userId: 1,
            gameId: 1 
        };

        mockPlayerRepository.updateById.mockResolvedValue(playerUpdatedMock);

        const result = await playerService.update(playerUpdatedMock.id, playerUpdatedMock);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(playerUpdatedMock);
    });

    test('Delete player', async () => {
        mockPlayerRepository.deleteById.mockResolvedValue(true);

        const result = await playerService.deleteById(1);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Successfully deleted');
    });

    test('Get player by User ID', async () => {
        const playerMock = { 
            id: 1, 
            userId: 99, 
            name: 'Player1' };
        mockPlayerRepository.getByUserId.mockResolvedValue(playerMock);

        const result = await playerService.getByUserId(99);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual(playerMock);
    });

    test('Should throw error if player not found by User ID', async () => {
        mockPlayerRepository.getByUserId.mockResolvedValue(null);
        const result = await playerService.getByUserId(99);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ message: 'Player not found', statusCode: 404 });
    });

    test('setReady updates the player status to isReady: true', async () => {
        const playerId = 1;

        mockPlayerRepository.updateById.mockResolvedValue(true);

        const result = await playerService.setReady(playerId);

        expect(result.isSuccess).toBe(true);
        expect(mockPlayerRepository.updateById).toHaveBeenCalledWith(
            { isReady: true }, 
            playerId
        );
    });

    test('setOwner updates the player status to isHost: true', async () => {
        const playerId = 1;
        const playerUpdatedMock = { id: 1, isHost: true };
        
        mockPlayerRepository.updateById.mockResolvedValue(playerUpdatedMock);

        const result = await playerService.setOwner(playerId);

        expect(result.isSuccess).toBe(true);
        expect(mockPlayerRepository.updateById).toHaveBeenCalledWith(
            { isHost: true }, 
            playerId
        );
    });

    test('Get player with score successfully', async () => {
        const playerWithScore = { 
            id: 1, 
            name: 'Eithan', 
            score: { 
                score: 150 
            } 
        };
        mockPlayerRepository.getPlayerWithScore.mockResolvedValue(playerWithScore);

        const result = await playerService.getPlayerWithScore(1);

        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual(playerWithScore);
    });

    test('sayUno updates the player status to saidUno: true', async () => {
        mockPlayerRepository.updateById.mockResolvedValue(true);

        const result = await playerService.sayUno(10);

        expect(result.isSuccess).toBe(true);
        expect(mockPlayerRepository.updateById).toHaveBeenCalledWith(
            { saidUno: true }, 
            10
        );
    });

    test('Get players with cards should resolve an array of players', async () => {
        const playersList = [{ id: 1 }, { id: 2 }];
        const player1Mock = { 
            id: 1, 
            hand: [{ color: 'RED' }] };
        const player2Mock = { 
            id: 2, 
            hand: [{ color: 'BLUE' }] };
        mockPlayerRepository.getPlayerWithCards
            .mockResolvedValueOnce(player1Mock)
            .mockResolvedValueOnce(player2Mock);

        const result = await playerService.getPlayersWithCards(playersList);

        expect(result.isSuccess).toBe(true);
        expect(result.value).toHaveLength(2);
        expect(result.value[0]).toEqual(player1Mock);
        expect(result.value[1]).toEqual(player2Mock);
    });

    test('checkIfCanPlay should return LEFT (400) if player HAS a playable card', async () => {
        const hand = [{ color: 'BLUE', value: '5' }];
        const topDiscard = { color: 'BLUE', value: '9' };

        mockCardService.verifyMatch.mockResolvedValue(Either.right());

        const result = await playerService.checkIfCanPlay(hand, topDiscard);

        expect(result.isSuccess).toBe(false);
        expect(result.value.statusCode).toBe(400);
        expect(result.value.message).toContain('You cannot draw a card');
    });
});