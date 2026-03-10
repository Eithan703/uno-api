import Either from '../utils/either.js';

export const createBlackListService = (blackListRepository) => {
    const invalidateToken = async (token) => {
        const tokenInvalidated = await blackListRepository.invalidate(token);
        if(!tokenInvalidated){
            return Either.left({
                message: 'Error invalidating token',
                statusCode: 503
            });
        }
        return Either.right(tokenInvalidated);
    }
    return { 
        invalidateToken
    }
}