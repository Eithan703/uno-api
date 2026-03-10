import Either from '../utils/either.js';
export const createPlayerService = (playerRepository, scoreService,
    userService, cardService) => {
    
    const getById = async (id) => {
        const player = await playerRepository.getById(id);
        if(!player){
            return Either.left({
                message: 'Player not found',
                statusCode: 404
            });
        }
        return Either.right(player);
    }

    const getByUserId = async (id) => {
        const player = await playerRepository.getByUserId(id);
        if(!player){
            return Either.left({
                message: 'Player not found',
                statusCode: 404
            });
        }
        return Either.right(player);
    }

    const getPlayerWithScore = async (id) => {
        const player = await playerRepository.getPlayerWithScore(id);
        if(!player){
            return Either.left({
                message: 'Player not found',
                statusCode: 404
            });
        }
        return Either.right(player);
    }

    const getPlayerWithCards = async (id) => {
        const player = await playerRepository.getPlayerWithCards(id);
        if (!player) {
            return Either.left({ 
                message: 'Player not found', 
                statusCode: 404 });
        }
        return Either.right(player);
    }

    const getPlayersWithCards = async (players, acc = []) => {
        if (players.length === 0) return Either.right(acc);

        const [current, ...remaining] = players;
        const result = await getPlayerWithCards(current.id);

        return result.flatMap((player) => 
            getPlayersWithCards(remaining, [...acc, player])
        );
    };

    const setReady = async (id) => {
        const data = {
            isReady: true   
        }
        return await update(id, data);
    }

    const setOwner = async(id) => {
        const data = {
            isHost: true
        }
        return await update(id, data);
    }

    const sayUno = async (playerId) => {
        return await update(playerId, 
            { saidUno: true }
        );
    }

    const create = async (userId, gameId) => {
        let user;
        let newPlayer;
        const result = await Either.chain(
            async () => userService.getUserProfileById(userId),
            async(userResult) => {
                user = userResult;
                const data = {
                    ...user,
                    gameId: gameId
                };
                const createdPlayer = await playerRepository.create(data);
                if (!createdPlayer) {
                    return Either.left({ 
                        message: 'Player creation error', 
                        statusCode: 503 
                    });
                }
                return Either.right(createdPlayer);
            },
            async (playerResult) => {
                newPlayer = playerResult;
                return await scoreService.create(newPlayer.id, gameId);
            }
        ); 
        return result.map(() => newPlayer);
    }

    const update = async (id, data) => {
        const player = await playerRepository.updateById(data, id);
        if(!player){
            return Either.left({
                message: 'Player update error',
                statusCode: 503
            });
        }
        return Either.right(player);
    }

    const deleteById = async (id) => {
        await playerRepository.deleteById(id);
        return Either.right({
                message: 'Successfully deleted',
        });
    }

    const checkIfCanPlay = async (cards, cardOnTopDiscard) => {
        if (cards.length === 0) {
            return Either.right();
        }
        const [currentCard, ...remaining] = cards;
        const matchResult = await cardService.verifyMatch(currentCard, cardOnTopDiscard);

        return matchResult.fold(
            () => checkIfCanPlay(remaining, cardOnTopDiscard),
            () => Either.left({
                message: "You cannot draw a card. You have a playable card in your hand.",
                statusCode: 400
            })
        );
    }

    return {
        getById, create, getByUserId, setOwner, setReady,
        update, deleteById, getPlayerWithScore, getPlayersWithCards,
        getPlayerWithCards, checkIfCanPlay, sayUno
    }
}