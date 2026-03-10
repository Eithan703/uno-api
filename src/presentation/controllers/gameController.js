export const createGameController = (gameService) => {

    const createGame = async (req, res) =>{
        let result = await gameService.create(req.body, req.user.id);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (newGame) => {
                res.status(201).json({
                    message: "Game created successfully",
                    game_id: newGame.id,
                    name: newGame.name,
                    rules: newGame.rules,
                    status: newGame.status,
                    maxPlayers: newGame.maxPlayers
                });
            }
        );    
    }

    const findGamebyID = async (req,res) => {
        let result = await gameService.getById(req.params.id);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (game) => {
                res.status(200).json({
                    id: game.id,
                    name: game.name,
                    rules: game.rules,
                    status: game.status,
                    maxPlayers: game.maxPlayers,
                    createdAt: game.createdAt
                });
            }
        );
    };
    
    const findPlayersGamebyID = async (req,res) => {
        const gameId = req.params.id;
        let result = await gameService.getGameWithPlayers(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (game) => {
                res.status(200).json({
                    game_id: game.id,
                    players: game.players.map(player => {
                        return {
                            id: player.id,
                            name: player.name, 
                            isReady: player.isReady,
                            isHost: player.isHost,
                        }
                    })
                });
            }
        );
    }

    const getCurrentAppointment = async (req,res) => {
        const gameId = req.params.id;
        let result = await gameService.getCurrentAppointment(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (player) => {
                res.status(200).json({
                    game_id: gameId,
                    current_player: player.name,
                    email: player.email
                });
            }
        );
    }

    const getTopDiscardCard = async (req,res) => {
        const gameId = req.params.id;
        let result = await gameService.getTopDiscardCard(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (card) => {
                res.status(200).json({
                    game_id: gameId,
                    top_card: {
                        color: card.color,
                        value: card.value
                    }
                });
            }
        );
    }

    const getPlayersScore = async (req,res) => {
        const gameId = req.params.id;
        let result = await gameService.getPlayersScore(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (players) => {
                res.status(200).json({
                    game_id: gameId,
                    players: players.map(player => {
                        return {
                            [player.name]: player.score.score                    
                        }
                    })
                });
            }
        );
    }

    const deleteGamebyID = async (req,res) => {
        const gameId = req.params.id;
        let result = await gameService.deleteById(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            () => {
                res.status(204).json();
            }
        );
    }

    const updateGamebyID = async (req,res) => {
        const gameId = req.params.id;
        const data = req.body;
        let result = await gameService.updateById(gameId, data);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (game) => {
                res.status(200).json(game);
            }
        );
    }

    const addPlayer = async (req, res) => {
        const gameId = req.body.game_id;
        const userId = req.user.id;
        let result = await gameService.addPlayer(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(200).json(data);
            }
        );
    }

    const startGame = async (req, res) => {
        const gameId = req.body.game_id;
        const userId = req.user.id;
        let result = await gameService.startGame(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(200).json(data);
            }
        );
    }

    const quitGame = async (req, res) => {
        const gameId = req.body.game_id;
        const userId = req.user.id;
        let result = await gameService.quitGame(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(200).json(data);
            }
        );
    }

    const endGame = async (req, res) => {
        const gameId = req.body.game_id;
        const userId = req.user.id;
        let result = await gameService.endGame(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(200).json(data);
            }
        );
    }

    const dealInitialCards = async (req, res) => {
        const gameId = req.params.id;
        const cardsPerPlayer = req.body.cardsPerPlayer;
        let result = await gameService.dealInitialCards(gameId, cardsPerPlayer);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                 res.status(200).json({
                    message: data.message,
                    players: data.players
                })
            }
        );
    }

    const playCard = async (req, res) => {
        const gameId = req.params.id;
        const userId = req.user.id;
        const card = req.body.cardPlayed;
        let result = await gameService.playCard(gameId, userId, card.color, card.value, card.declaredColor);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                    cardOnTopDiscard: error.cardOnTopDiscard
                });
            },
            (data) => {
                res.status(200).json(data)
            }
        );
    }

    const stealACard = async (req, res) => {
        const gameId = req.params.id;
        const userId = req.user.id;
        let result = await gameService.stealACard(gameId, userId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json({
                    message: data.message,
                    cardDrawn: data.cardDrawn 
                })
            }
        );
    }

    const sayUno = async (req, res) => {
        const gameId = req.params.id;
        const userId = req.user.id;
        let result = await gameService.sayUno(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json({
                    message: data.message,
                })
            }
        );
    }

    const accusePlayer = async (req, res) => {
        const gameId = req.params.id;
        const playerId = req.body.challengedPlayer;
        const userId = req.user.id;
        let result = await gameService.accusePlayer(userId, playerId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json({
                    message: data.message,
                    nextPlayer: data.nextPlayer
                })
            }
        );
    }

    const passTurn = async (req, res) => {
        const gameId = req.params.id;
        const userId = req.user.id;
        let result = await gameService.passTurn(gameId, userId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json({
                    message: data.message,
                    action: data.action,
                    nextPlayer: data.nextPlayer
                })
            }
        );
    }

    const getGameDetails = async (req, res) => {
        const gameId = req.params.id;
        let result = await gameService.getGameDetails(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json(data)
            }
        );
    }

    const getHandOnPlayer = async (req, res) => {
        const gameId = req.params.id;
        const userId = req.user.id;
        let result = await gameService.getHandOnPlayer(userId, gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json(data)
            }
        );
    }

    const getGameHistory = async (req, res) => {
        const gameId = req.params.id;
        let result = await gameService.getGameHistory(gameId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message, 
                });
            },
            (data) => {
                res.status(200).json(data)
            }
        );
    }

    return {
        createGame, findGamebyID, findPlayersGamebyID, getCurrentAppointment,
        getTopDiscardCard, deleteGamebyID, updateGamebyID, addPlayer, startGame,
        quitGame, endGame, getPlayersScore, dealInitialCards, playCard,
        stealACard, sayUno, accusePlayer, passTurn, getGameDetails, getHandOnPlayer,
        getGameHistory
    }
}