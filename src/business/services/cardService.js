import { CARD_COLORS, CARD_VALUES, ACTION_VALUES, SPECIAL_VALUES } from '../../data/models/constants/cardValues.js';
import { CARD_STATUS } from '../../data/models/constants/cardStatus.js';
import Either from '../utils/either.js';
import repeatAsync from '../utils/functionApplier.js'

export const createCardService = (cardRepository) => {
    
    const getById = async (Id) => {
        const card = await cardRepository.getById(Id);
        if(!card){
            return Either.left({
                message: 'Card not found',
                statusCode: 404
            });
        }
        return Either.right(card);
    }

    const getTopDiscard = async (gameId) => {
        const card = await cardRepository.getTopDiscard(gameId);
        if(!card){
            return Either.left({
                message: 'Card not found',
                statusCode: 404
            });
        }
        return Either.right(card);
    }

    const getTopDeck = async (gameId) => {
        const card = await cardRepository.getTopDeck(gameId); 
        
        if (card) {
            return Either.right(card);
        }
        return Either.chain(
            async () => reshuffleDeck(gameId),
            async () => {
                const newCard = await cardRepository.getTopDeck(gameId);
                
                if (!newCard) {
                    return Either.left({
                        message: "Critical Error: No cards available even after reshuffle.",
                        statusCode: 500
                    });
                }
                return newCard; 
            }
        );
    }

    const create = async (data) => {
        const newCard =  await cardRepository.create(data);
        if(!newCard){
            return Either.left({
                message: 'Error creating card. Verify that the Game and Player exist in the database.',
                statusCode: 503
            });
        }
        return Either.right(newCard);
    }

    const updateById = async (id, data) => {
        const [affectedRows] =  await cardRepository.updateById(data, id); 
        if(affectedRows === 0){
            return Either.left({
                message: 'Card update error',
                statusCode: 500
            });
        }
        return Either.right(affectedRows);
    }

    const setOnDiscards = async (card, declaredColor = null) => {
        return Either.chain(
            async () => {
                if (!declaredColor) {
                    return Either.right(null);
                }
                if (!verifySpecialCard(card)) {
                    return Either.left({
                        message: "You cannot declare a new color for a normal card.",
                        statusCode: 400
                    });
                }
                const validColors = [
                    CARD_COLORS.RED, 
                    CARD_COLORS.BLUE, 
                    CARD_COLORS.GREEN, 
                    CARD_COLORS.YELLOW
                ];
                
                if (!validColors.includes(declaredColor)) {
                    return Either.left({
                        message: `Invalid color: ${declaredColor}. You must choose RED, BLUE, GREEN, or YELLOW.`,
                        statusCode: 400
                    });
                }
                return Either.right(declaredColor);
            },
            async (validatedColor) => {
                const data = {
                    status: CARD_STATUS.DISCARD,
                    playerId: null,
                    ...(validatedColor && { color: validatedColor })
                };

                return updateById(card.id, data);
            }
        );
    }

    const verifySpecialCard = (card) => {
        if (card.color === CARD_COLORS.SPECIAL) return true;
        return false;
    }

    const deleteById = async (id) => {
        await cardRepository.deleteById(id);
        return Either.right({
                message: 'Successfully deleted',
        });
    }

    const generateCopies = (baseCard, quantity, acc = []) => {
        if (quantity === 0) return acc;
        return generateCopies(baseCard, quantity - 1, [...acc, { ...baseCard }]);
    };

    const generateCardsForValues = (gameId, color, values, quantity, acc = []) => {
        if (values.length === 0) return acc; 
        
        const [currentValue, ...remainingValues] = values;
        const card = { 
            gameId, 
            color, 
            value: currentValue, 
            status: CARD_STATUS.DECK, 
            playerId: null 
        }
        const newCards = generateCopies(card, quantity);
        
        return generateCardsForValues(gameId, color, remainingValues, quantity, [...acc, ...newCards]);
    };

    const generateColoredCards = (gameId, colors, numbers, actions, acc = []) => {
        if (colors.length === 0) return acc;
        
        const [currentColor, ...remainingColors] = colors;

        const numberCards = generateCardsForValues(gameId, currentColor, numbers, 2);
        const actionCards = generateCardsForValues(gameId, currentColor, actions, 2);

        return generateColoredCards(gameId, remainingColors, numbers, actions, 
            [...acc, ...numberCards, ...actionCards]);
    };

    const generateDeck = async(gameId) => {

        const normalColors = [CARD_COLORS.RED, CARD_COLORS.BLUE, CARD_COLORS.GREEN, CARD_COLORS.YELLOW];
        const actionsArray = Object.values(ACTION_VALUES);
        const specialsArray = Object.values(SPECIAL_VALUES);

        let coloredCards = generateColoredCards(gameId, normalColors, CARD_VALUES, actionsArray);
        const wildCards = generateCardsForValues(gameId, CARD_COLORS.SPECIAL, specialsArray, 4);

        coloredCards = coloredCards.sort(() => Math.random() - 0.5);
        const firstDiscardCard = coloredCards.pop();
        firstDiscardCard.status = CARD_STATUS.DISCARD;

        let deckData = [...coloredCards, ...wildCards];
        deckData = deckData.sort(() => Math.random() - 0.5);

        deckData.push(firstDiscardCard);

        const result = await cardRepository.createMany(deckData);

        if(!result){
            return Either.left({ 
                message: 'Error creating deck', 
                statusCode: 500 
            });
        }
        return Either.right(result);
    }

    const dealOneCard = async (gameId, playerId) => {
        let cardId;
        const result = await Either.chain(
            async () => getTopDeck(gameId),
            async (card) => {
                cardId = card.id;
                return updateById(card.id, {
                    playerId: playerId,
                    status: CARD_STATUS.HAND,
                })
            },
            async () => getById(cardId)
        );
        return result;
    }

    const dealCards = async (gameId, players, cardsPerPlayer) => {
        if (players.length === 0) return Either.right();

        const [current, ...remaining] = players;

        const result = await repeatAsync(cardsPerPlayer, () => 
            dealOneCard(gameId, current.id)
        );

        return result.flatMapAsync(() => dealCards(gameId, remaining, cardsPerPlayer))
    }

    const findCardOnHand = async (cards, cardColor, cardValue) => {
        if (cards.length === 0) {
            return Either.left({ 
                    message: 'Card on hand not found', 
                    statusCode: 404 
                });
        }
        const [currentCard, ...remaining] = cards;

        if(currentCard.color === cardColor && currentCard.value === cardValue){
            return Either.right(currentCard);
        }
        return findCardOnHand(remaining, cardColor, cardValue);
    }

    const verifyMatch = async (card, cardOnTopDiscard) => {
        if(card.color === CARD_COLORS.SPECIAL){ 
            return Either.right();
        }

        if(card.color === cardOnTopDiscard.color || card.value === cardOnTopDiscard.value){
            return Either.right();
        }
        return Either.left({ 
                message: 'Invalid card. Please play a card that matches the top card on the discard pile.', 
                cardOnTopDiscard: [cardOnTopDiscard.color, cardOnTopDiscard.value],
                statusCode: 400 
            });
    }

    const reshuffleDeck = async (gameId) => {
        return Either.chain(
            async () => getTopDiscard(gameId), 
            async (topDiscard) => {
                const result = await cardRepository.recycleDiscards(gameId, topDiscard.id);
                
                if (!result) {
                    return Either.left({
                        message: 'No cards left to reshuffle',
                        statusCode: 400
                    });
                }
                return Either.right();
            }
        );
    }

    return {
        getById, create, generateDeck, getTopDiscard,
        updateById, deleteById, dealCards, getTopDeck,
        dealOneCard, findCardOnHand, verifyMatch, setOnDiscards
    }
}