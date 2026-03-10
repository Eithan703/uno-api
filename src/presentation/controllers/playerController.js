export const createPlayerController = (playerService) => {

    const createPlayer = async (req, res) =>{
        const userId = req.user.id;
        const gameId = req.body.gameId;
        let result = await playerService.create(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (newPlayer) => {
                res.status(201).json({
                    id: newPlayer.id,
                    name: newPlayer.name,
                    age: newPlayer.age,
                    email: newPlayer.email,
                    createdAt: newPlayer.createdAt
                });
            }
        );
    }

    const findPlayerbyID = async (req,res) => {
        const playerId = req.params.id
        let result = await playerService.getById(playerId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (player) => {
                res.status(200).json({
                    id: player.id,
                    name: player.name,
                    age: player.age,
                    email: player.email,
                    createdAt: player.createdAt
                });
            }
        );
    }

    const deletePlayerbyID = async (req,res) => {
        const playerId = req.params.id
        let result = await playerService.deleteById(playerId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(204).json({data});
            }
        );
    }

    const updatePlayerbyID = async (req,res) => {
        const playerId = req.params.id
        const data = req.body;
        let result = await playerService.update(playerId, data);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (player) => {
                res.status(200).json(player);
            }
        );
    }

    return{
        createPlayer, findPlayerbyID, deletePlayerbyID, updatePlayerbyID 
    }
}