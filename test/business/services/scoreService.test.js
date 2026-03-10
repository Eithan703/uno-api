import { createScoreService } from '../../../src/business/services/scoreService.js';
import { jest } from '@jest/globals';

describe('scoreService tests', () => {
    let mockScoreRepository;
    let scoreService;

    beforeEach(() => {
        mockScoreRepository = {
            getById: jest.fn(),
            create: jest.fn(),
            updateById: jest.fn(),
            deleteById: jest.fn()
        };

        scoreService = createScoreService(mockScoreRepository);
    });

    test('Create new score', async () => {
        const gameId = 1234;
        const playerId = 4567;
        const newScoreMock = {
            id: 1,
            playerId: playerId,
            gameId: gameId,
            score: 0,
        } 

        mockScoreRepository.create.mockResolvedValue(newScoreMock);

        const result = await scoreService.create(playerId, gameId);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(newScoreMock);
    });

    test('It should throw a "not found" error.', async () => {
        mockScoreRepository.getById.mockResolvedValue(null);

        const result = await scoreService.getById(1243);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ message: 'Score not found', statusCode: 404 });
    });

    test('Update Score', async () => {
        const data = {
            score: 100,
        }
        const scoreUpdatedMock = {
            id: 1,
            playerId: 1234,
            gameId:5678,
            score: 100,
        };

        mockScoreRepository.updateById.mockResolvedValue(scoreUpdatedMock);

        const result = await scoreService.updateById(data, 1);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(data);
    });

    test('Delete score', async () => {
        mockScoreRepository.deleteById.mockResolvedValue(true);
        
        const result = await scoreService.deleteById(1);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Successfully deleted');
    });
});