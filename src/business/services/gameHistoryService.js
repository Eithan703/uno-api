import Either from '../utils/either.js';

export const createGameHistoryService = (gameHistoryRepository) => {

    const create = async (data) => {
        const newGameHistory = await gameHistoryRepository.create(data);
        if(!newGameHistory) {
            return Either.left({
                message: 'Error creating History',
                statusCode: 503
            });
        }
        return Either.right(newGameHistory);
    }

    const getGameHistory = async (gameId) => {
        const gameHistory = await gameHistoryRepository.getGameHistory(gameId);
        return Either.right(gameHistory);
    }

    const getPlayerActions = async (playerId) => {
        const playerActions = await gameHistoryRepository.getPlayerActions(playerId);
        return Either.right(playerActions);
    }

    const getLastPlayerAction = async (playerId) => {
        const playerAction = await gameHistoryRepository.getLastPlayerAction(playerId);
        if(!playerAction) return Either.right(null);
        const playerActionData = {
            action: playerAction.action,
            details: playerAction.details,
            turnNumber: playerAction.turnNumber
        }
        return Either.right(playerActionData);
    }

    const checkLastAction = async (playerId, currentTurnNumber) => {
        const result = await Either.chain(
            async () => getLastPlayerAction(playerId),
            async(lastAction) => {
                if (!lastAction || lastAction.turnNumber !== currentTurnNumber) {
                    return Either.left({
                        message: "You need playing or drawing a card first.",
                        statusCode: 400
                    });
                }
                return Either.right(lastAction);
            }
        );
        return result;
    }

    const checkFirstAction = async (playerId, currentTurnNumber) => {
        const result = await Either.chain(
            async () => getLastPlayerAction(playerId),
            async(lastAction) => {
                if (lastAction && lastAction.turnNumber === currentTurnNumber) {
                    return Either.left({
                        message: "You have already played or stolen a card, so you must pass your turn.",
                        statusCode: 400
                    });
                }
                return Either.right(lastAction);
            }
        );
        return result;
    }

    return {create, getGameHistory, getPlayerActions, getLastPlayerAction, checkLastAction, checkFirstAction}
}