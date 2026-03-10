import Either from '../utils/either.js';

export const createScoreService = (scoreRepository, gameService, playerService) => {

    const getById = async (Id) => {
        const score = await scoreRepository.getById(Id);
        if(!score){
            return Either.left({
                message: 'Score not found',
                statusCode: 404
            });
        }
        return Either.right(score);
    }

    const create = async (playerId, gameId) => {
        const data = {
            playerId: playerId,
            gameId: gameId
        }
        const newScore = await scoreRepository.create(data);
        if(!newScore){
            return Either.left({
                message: 'Error creating score. Verify that the Game and Player exist in the database.',
                statusCode: 503
            });
        }
        return Either.right(newScore);
    }

    const updateById = async (data, id) => {
        const scoreUpdate =  await scoreRepository.updateById(data, id); 
        if(!scoreUpdate){
            return Either.left({
                message: 'Score update error',
                statusCode: 503
            });
        }
        return Either.right(data);
    }

    const deleteById = async (id) => {
        await scoreRepository.deleteById(id);
        return Either.right({
                message: 'Successfully deleted',
        });
    }

    return {
        getById, create, 
        updateById, deleteById
    };
}