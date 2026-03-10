export const createScoreController = (scoreService) => {

    const createScore = async (req, res) =>{
        const playerId = req.body.playerId;
        const gameId = req.body.gameId
        let result = await scoreService.create(playerId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (newScore) => {
                res.status(201).json({
                    id: newScore.id,
                    playerId: newScore.playerId,
                    gameId: newScore.gameId,
                    score: newScore.score,
                    createdAt: newScore.createdAt
                });
            }
        )  
    }

    const findScorebyID = async (req,res) => {
        const scoreId = req.params.id
        let result = await scoreService.getById(scoreId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (score) => {
                res.status(200).json({
                    id: score.id,
                    playerId: score.playerId,
                    gameId: score.gameId,
                    score: score.score,
                    createdAt: score.createdAt
                });
            }
        )  
    }

    const deleteScorebyID = async (req,res) => {
        const scoreId = req.params.id
        let result = await scoreService.deleteById(scoreId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(204).json({data});
            }
        )
    }

    const updateScorebyID = async (req,res) => {
        const scoreId = req.params.id;
        const data = req.body;
        let result = await scoreService.updateById(data, scoreId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (score) => {
                res.status(201).json(score);
            }
        )  
    }

    return{
        createScore, findScorebyID, deleteScorebyID,updateScorebyID
    }
}