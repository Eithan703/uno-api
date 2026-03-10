import { createCardService } from '../../../src/business/services/cardService.js';
import { CARD_COLORS, CARD_VALUES } from '../../../src/data/models/constants/cardValues.js';
import { CARD_STATUS } from '../../../src/data/models/constants/cardStatus.js';
import { jest } from '@jest/globals';

describe('cardService tests', () => {
    let mockCardRepository;
    let cardService;

    beforeEach(() => {
        mockCardRepository = {
            getById: jest.fn(),
            create: jest.fn(),
            updateById: jest.fn(),
            deleteById: jest.fn(),
            getTopDiscard: jest.fn(),
            getTopDeck: jest.fn(),
            createMany: jest.fn()
        };

        cardService = createCardService(mockCardRepository);
    });

    test('Create new card', async () => {
        const gameId = 1234;
        const data = {
            color: CARD_COLORS[0],
            value: CARD_VALUES[0],
            gameId: gameId
        } 
        const newCardMock = {
            id: 1,
            color: CARD_COLORS[0],
            value: CARD_VALUES[0],
            status: CARD_STATUS.DECK,
            gameId: gameId
        } 

        mockCardRepository.create.mockResolvedValue(newCardMock);

        const result = await cardService.create(data);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(newCardMock);
    });

    test('It should throw a "not found" error.', async () => {
        mockCardRepository.getById.mockResolvedValue(null);

        const result = await cardService.getById(1243);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ 
            message: 'Card not found', 
            statusCode: 404 
        });
    });

    test('Update card successfully', async () => {
        const dataToUpdate = { 
            status: CARD_STATUS.DISCARD 
        };
        mockCardRepository.updateById.mockResolvedValue([1]);

        const result = await cardService.updateById(1, dataToUpdate);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toBe(1); 
        expect(mockCardRepository.updateById).toHaveBeenCalledWith(dataToUpdate, 1);
    });

    test('Update card should fail if no rows affected', async () => {
        const dataToUpdate = { 
            status: CARD_STATUS.DISCARD 
        };
        mockCardRepository.updateById.mockResolvedValue([0]);

        const result = await cardService.updateById(999, dataToUpdate);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({
            message: 'Card update error',
            statusCode: 500
        });
    });

    test('Delete card', async () => {
        mockCardRepository.deleteById.mockResolvedValue(true);

        const result = await cardService.deleteById(1);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('Successfully deleted');
    });

    test('Get top discard card', async () => {
        const cardMock = {
            color: CARD_COLORS[0],
            value: CARD_VALUES[0],
            status: CARD_STATUS.DISCARD,
            gameId: 1234
        }
        mockCardRepository.getTopDiscard.mockResolvedValue(cardMock);

        const result = await cardService.getTopDiscard(1234);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(cardMock);
    });

    test('Generate Deck successfully', async () => {
        const gameId = 100;
        mockCardRepository.createMany.mockResolvedValue(true);
        
        const result = await cardService.generateDeck(gameId);

        expect(result.isSuccess).toBe(true);
        expect(mockCardRepository.createMany).toHaveBeenCalled();
        
        const deckDataPassed = mockCardRepository.createMany.mock.calls[0][0];
        expect(deckDataPassed.length).toBe(104);
    });

    test('Should throw error if generateDeck fails', async () => {
        mockCardRepository.createMany.mockResolvedValue(null);

        const result = await cardService.generateDeck(100);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Error creating deck');
    });

    test('It should throw error if top discard card is not found', async () => {
        mockCardRepository.getTopDiscard.mockResolvedValue(null);

        const result = await cardService.getTopDiscard(999);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Card not found');
    });

    test('Get card by ID successfully', async () => {
        const mockCard = { 
            id: 5, 
            color: 'RED', 
            value: '5' };
        mockCardRepository.getById.mockResolvedValue(mockCard);

        const result = await cardService.getById(5);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual(mockCard);
        expect(mockCardRepository.getById).toHaveBeenCalledWith(5);
    });

    test('Find card on hand should return the card if it exists', async () => {
        const hand = [
            { id: 1, color: 'BLUE', value: '2' },
            { id: 2, color: 'RED', value: '5' },
            { id: 3, color: 'GREEN', value: 'SKIP' }
        ];

        const result = await cardService.findCardOnHand(hand, 'RED', '5');
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual({ id: 2, color: 'RED', value: '5' });
    });

    test('Find card on hand should fail if card is not in hand', async () => {
        const hand = [
            { id: 1, color: 'BLUE', value: '2' }
        ];

        const result = await cardService.findCardOnHand(hand, 'YELLOW', '9');
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ 
            message: 'Card on hand not found', 
            statusCode: 404 
        });
    });

    test('Verify match should succeed if color or value matches', async () => {
        const cardToPlay = { 
            color: 'YELLOW', 
            value: '7' 
        };
        const topDiscardColorMatch = { 
            color: 'YELLOW', 
            value: '3' 
        };
        let result = await cardService.verifyMatch(cardToPlay, topDiscardColorMatch);
        expect(result.isSuccess).toBe(true);

        const topDiscardValueMatch = { 
            color: 'GREEN', 
            value: '7' 
        };
        result = await cardService.verifyMatch(cardToPlay, topDiscardValueMatch);
        expect(result.isSuccess).toBe(true);
    });

    test('Verify match should fail if neither color nor value matches', async () => {
        const cardToPlay = { 
            color: 'RED', 
            value: '5' 
        };
        const topDiscardCard = { 
            color: 'BLUE', 
            value: '9' 
        };
        const result = await cardService.verifyMatch(cardToPlay, topDiscardCard);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.statusCode).toBe(400);
        expect(result.value.message).toContain('Invalid card');
    });

    test('Set on discards should update card status and remove player', async () => {
        const cardId = 42;
        mockCardRepository.updateById.mockResolvedValue([1]);

        const result = await cardService.setOnDiscards({ id: cardId, color: 'RED' });
        
        expect(result.isSuccess).toBe(true);
        expect(mockCardRepository.updateById).toHaveBeenCalledWith(
            { status: CARD_STATUS.DISCARD, playerId: null }, 
            cardId
        );
    });

    test('Deal one card should get top deck, update it, and return the card', async () => {
        const gameId = 10;
        const playerId = 99;
        
        const mockDeckCard = { 
            id: 5, 
            color: 'YELLOW', 
            value: 'REVERSE' 
        };
        const mockUpdatedCard = { ...mockDeckCard, playerId: playerId, status: CARD_STATUS.HAND };

        mockCardRepository.getTopDeck.mockResolvedValue(mockDeckCard);
        mockCardRepository.updateById.mockResolvedValue([1]);
        mockCardRepository.getById.mockResolvedValue(mockUpdatedCard);

        const result = await cardService.dealOneCard(gameId, playerId);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toEqual(mockUpdatedCard);
        expect(mockCardRepository.getTopDeck).toHaveBeenCalledWith(gameId);
        expect(mockCardRepository.updateById).toHaveBeenCalledWith(
            { playerId: playerId, status: CARD_STATUS.HAND },
            mockDeckCard.id
        );
    });
});