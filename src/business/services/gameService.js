import { USER_STATUS } from '../../data/models/constants/userStatus.js';
import { GAME_STATUS } from '../../data/models/constants/gameStatus.js';
import { GAME_ACTIONS } from '../../data/models/constants/gameActions.js';
import { ACTION_VALUES, CARD_COLORS, SPECIAL_VALUES } from '../../data/models/constants/cardValues.js';
import Either from '../utils/either.js';

export const createGameService = (gameRepository, playerService, 
    userService, cardService, gameHistoryService) => {
    
    const getById = async (Id) => {
        const game = await gameRepository.getById(Id);
        if(!game){
            return Either.left({ 
                message: 'Game not found', 
                statusCode: 404 
            });
        }
        return Either.right(game);
    }

    const create = async (data, userId) => {
        let newGame = await gameRepository.create(data);
        if(!newGame){
            return Either.left({ 
                message: 'The game could not be created', 
                statusCode: 503 
            });
        } 
        let owner;

        const result = await Either.chain(
            async () => playerService.create(userId, newGame.id),
            async(player) => {
                owner = player
                return cardService.generateDeck(newGame.id);
            },
            async () => userService.setStatus(userId, USER_STATUS.IN_LOBBY),
            async () =>  playerService.setOwner(owner.id)
        );
        
        return result.map(() => newGame);
    }

    const updateById = async (id, data) => {
        const game = await gameRepository.updateById(data, id);
        
        if(!game){
            return Either.left({
                message: 'Game update error', 
                statusCode: 503
            });
        }

        return Either.right(game);
    }

    const deleteById = async (id) => {
        await gameRepository.deleteById(id);;
        return Either.right();
    }

    const addPlayer = async (userId, gameId) => {
        let user;
        let game;
        let player;
        const result = await Either.chain(
            async () => userService.getUserProfileById(userId),
            async (userResult) => {
                user = userResult;
                if (user.status === USER_STATUS.IN_GAME || user.status === USER_STATUS.IN_LOBBY) {
                    return Either.left({ 
                        message: 'You are in a game now', 
                        statusCode: 400 
                    });
                }
                return Either.right(user);
            },
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                const isUserInGame = game.players.some(player => player.userId === userId);
            
                if (isUserInGame) {
                    return Either.left({ 
                        message: 'You are in this game now', 
                        statusCode: 400 
                    });
                }
                return Either.right(game);
            },
            async () => {
                let playersCount = game.players.length;
        
                if(game.maxPlayers <= playersCount){
                    return Either.left({ 
                        message: 'Game with no vacancies available', 
                        statusCode: 400 
                    });
                }
                return Either.right(game);
            },
            async () => {
                if (game.status !== GAME_STATUS.WAITING) {
                    return Either.left({ 
                        message: 'This game is no longer accepting players.', 
                        statusCode: 400 
                    });
                }
                return Either.right(game);
            },
            async () => playerService.create(userId, gameId),
            async (playerResult) => {
                player = playerResult;
                return await userService.setStatus(userId, USER_STATUS.IN_LOBBY);
            },
            async () => {
                const playerIds = game.players.map(p => p.id);
                playerIds.push(player.id);
                const shuffledIds = playerIds.sort(() => Math.random() - 0.5);
                const turnOrder = { turnOrder: shuffledIds };
                
                return updateById(gameId, turnOrder);
            }
        );

        return result.map(() => ({ 
            message: 'User joined the game successfully' 
        }));
    }

    const getGameWithPlayers = async (gameId) => {
        const game = await gameRepository.getGameWithPlayers(gameId);
        if(!game){
            return Either.left({ 
                message: 'Game not found', 
                statusCode: 404 
            });
        }

        if(game.players.length === 0){
            return Either.left({ 
                message: 'Players not found', 
                statusCode: 404 
            });
        }

        return Either.right(game);
    }

    const getGameWithPlayersAndHands = async (gameId) => {
        const game = await gameRepository.getGameWithPlayersAndHands(gameId);
        if(!game){
            return Either.left({ 
                message: 'Game not found', 
                statusCode: 404 
            });
        }
        return Either.right(game);
    }

    const startGame = async (userId, gameId) => {
        let game;
        let player;
        let shuffledIds;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                player = gameResult.players.find(player => player.userId === userId);
                if(!player){
                    return Either.left({ 
                        message: 'Player not found', 
                        statusCode: 404 
                    });
                }
                return Either.right(player);
            },
            async(playerResult) => playerService.setReady(playerResult.id),
            async () => getGameWithPlayers(gameId),
            async (gameUpdated) => {
                game = gameUpdated;
                let allIsReady = game.players.every(player => player.isReady === true); 
                if(!allIsReady){
                    return Either.left({ 
                        message: 'Waiting for the others to be ready', 
                        statusCode: 202 
                    });
                }
                return Either.right(game);
            },
            async () => {
                const statusPromises = game.players.map(p => 
                    userService.setStatus(p.userId, USER_STATUS.IN_GAME)
                );
                const statusResults = await Promise.all(statusPromises);
                
                const sequenceResult = await Either.sequence(statusResults);
                return sequenceResult.map(() => game);
            },
            async () => {
                const playerIds = game.players.map(p => p.id);
                shuffledIds = playerIds.sort(() => Math.random() - 0.5);

                const data = {
                    status: GAME_STATUS.IN_GAME,
                    turnOrder: shuffledIds,
                };

                return updateById(gameId, data);
            },
            async () => {
                const turnOrderNames = shuffledIds.map(id => {
                    const foundPlayer = game.players.find(p => p.id === id);
                    return foundPlayer.name; 
                });
                return Either.right(turnOrderNames);
            }
        );

        return result.map((turnOrderNames) => ({ 
            message: 'Game started successfully',
            turnOrder: turnOrderNames
        }));
    }

    const quitGame = async (userId, gameId) => {
        let game;
        let player;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                player = game.players.find(player => player.userId === userId);
                if(!player){
                    return Either.left({ 
                        message: 'Player not found', 
                        statusCode: 404 
                    });
                }
                return Either.right(player);
            },
            async (player) => playerService.deleteById(player.id),
            async () => userService.setStatus(userId, USER_STATUS.ONLINE),
            async () => {
                const playersCount = game.players.length -1;

                if(playersCount === 0){
                    const data = {
                        status: GAME_STATUS.FINALIZED,
                    };
                    return await updateById(gameId, data)
                }
                return Either.right();
            }
        );

        return result.map(() => ({
            message: "User left the game successfully"
        }));
    }

    const endGame = async (userId, gameId) => {
        let game;
        let player;
        const result = await Either.chain (
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                player = game.players.find(player => player.userId === userId);
                if(!player.isHost){
                    return Either.left({ 
                        message: 'Only the host can end the game', 
                        statusCode: 202
                    });
                }
                return Either.right(player);
            },
            async () => {
                const statusPromises = game.players.map(p => 
                    userService.setStatus(p.userId, USER_STATUS.ONLINE)
                );
                const statusResults = await Promise.all(statusPromises);
                
                const sequenceResult = await Either.sequence(statusResults);
                return sequenceResult.map(() => game);
            },
            async () => {
                const status = {
                    status: GAME_STATUS.FINALIZED
                }
                
                return await updateById(gameId, status);
            }  
        );
        return result.map(() => ({
            message: 'Game ended successfully'
        }));
    }

    const getCurrentAppointment = async(gameId) => {
        return Either.chain(
            async () => getGameWithPlayers(gameId),
            async (game) => {
                const playerId = game.turnOrder[game.currentPlayerIndex];
                const player = game.players.find(player => player.id === playerId);
                
                if (!player) { 
                    return Either.left({ 
                        message: 'Player not found in game', 
                        statusCode: 404 
                    });
                }
                
                return Either.right(player); 
            }
        );
    }

    const getTopDiscardCard = async(gameId) => {
        return await cardService.getTopDiscard(gameId);
    }

    const getPlayersScore = async (gameId) => {
        return Either.chain(
            async () => getGameWithPlayers(gameId),
            async (game) => {
                const playerResults = await Promise.all(
                    game.players.map(player => playerService.getPlayerWithScore(player.id))
                );

                const failedResult = playerResults.find(result => !result.isSuccess);
                if (failedResult) {
                    return failedResult; 
                }

                const players = playerResults.map(result => result.value);
                
                return Either.right(players);
                }
        );
    }

    const dealInitialCards = async (gameId, cardsPerPlayer) => {
        let game;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => { 
                game = gameResult;
                return verifyGameStatus(game.status)
            },
            async () => cardService.dealCards(gameId, game.players, cardsPerPlayer),
            async () => playerService.getPlayersWithCards(game.players)
        );
        return result.map((playersData) => {
            const cleanPlayersFormat = {};
            playersData.forEach(player => {
                const formattedCards = player.hand.map(card => `${card.color} ${card.value}`);
                cleanPlayersFormat[player.name] = formattedCards;
            });

            return {
                message: "Cards dealt successfully.",
                players: cleanPlayersFormat
            };
        });
    }

    const verifyGameStatus = (gameStatus) => {
        if(gameStatus !== GAME_STATUS.IN_GAME){
            return Either.left({
                message: 'The game was not started.', 
                statusCode: 400 
            })
        }
        return Either.right();
    }

    const playCard = async (gameId, userId, cardColor, cardValue, declaredColor) => {
        let card;
        let game;
        let player;
        let isWinner;
        let nextPlayerIndex;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                if (cardColor === CARD_COLORS.SPECIAL && !declaredColor) {
                    return Either.left({
                        message: "You must declare a new color when playing a Wild card.",
                        statusCode: 400
                    });
                }
                return verifyGameStatus(game.status);
            },
            async () => findPlayerOnGame(game.players, userId),
            async (playerResult) => verifyTurn(playerResult, game.turnOrder, game.currentPlayerIndex),
            async (playerResult) => playerService.getPlayerWithCards(playerResult.id),
            async (playerWithCards) => {
                player = playerWithCards;
                return cardService.findCardOnHand(playerWithCards.hand, cardColor, cardValue);
            },
            async (cardResult) => {
                card = cardResult;
                return await cardService.getTopDiscard(gameId);
            },
            async (cardOnTopDiscard) => cardService.verifyMatch(card, cardOnTopDiscard),
            async () => cardService.setOnDiscards(card, declaredColor),
            async () => {
                isWinner = (player.hand.length - 1) === 0; 
                const actionToSave = isWinner ? GAME_ACTIONS.WINNER : GAME_ACTIONS.PLAY_CARD;

                const dataHistory = {
                    action: actionToSave,
                    details: {
                        color: card.color,
                        value: cardValue,
                        declaredColor: declaredColor || undefined
                    },
                    turnNumber: game.currentTurnNumber,
                    gameId: game.id,
                    playerId: player.id
                };
                return gameHistoryService.create(dataHistory);
            },
            async () => defineNextTurn(
                    game.currentPlayerIndex, 
                    game.turnOrder.length,
                    card.value,
                    game.turnDirection
            ),
            async (nextTurnResult) => {              
                nextPlayerIndex = nextTurnResult.nextIndex  
                const nextPlayerId = game.turnOrder[nextPlayerIndex];
                return applyPenalty(game.id, nextPlayerId, cardValue);
            },
            async () => {
                if (isWinner) {
                    const gameEnd = {
                        id: game.id,
                        status: GAME_STATUS.FINALIZED
                    }
                    await updateById(gameEnd)
                    return await getPlayersScore(game.id);
                }
                return await getNextPlayer(nextPlayerIndex, game.turnOrder);
            }
        );
        return result.map((data) => {
            if (Array.isArray(data)) {
                const finalScores = {};
                data.forEach(p => {
                    finalScores[p.name] = p.score; 
                });

                return {
                    message: `${player.name} has won the game!, game over`,
                    scores: finalScores
                };
            }
            return {
                message: "Card played successfully.",
                nextPlayer: data.name
            };
        });
    }

    const verifyTurn = async (player, turnOrder, currentPlayerIndex) => {
        const currentPlayerId = turnOrder[currentPlayerIndex];
            if(currentPlayerId.toString() !== player.id.toString()){
                return Either.left({
                    message: 'It is not your turn', 
                    statusCode: 400
                })
            }
            return Either.right(player);
    }

    const findPlayerOnGame = async (players, userId) => {
        const player = players.find(
            player => player.userId.toString() === userId.toString()
        );
        if(!player){
            return Either.left({
                message: 'You are not in this game.', 
                statusCode: 404 
            })
        }
        return Either.right(player);
    } 

    const stealACard = async (gameId, userId) => {
        let game;
        let player;
        let card;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                return verifyGameStatus(game.status);
            },
            async () => findPlayerOnGame(game.players, userId),
            async (playerResult) => {
                player = playerResult;
                return verifyTurn(player, game.turnOrder, game.currentPlayerIndex);
            },
            async () => gameHistoryService.checkFirstAction(player.id, game.currentTurnNumber),
            async () => playerService.getPlayerWithCards(player.id),
            async (playerResult) => {
                player = playerResult;
                return cardService.getTopDiscard(gameId)
            },
            async (topDiscard) => playerService.checkIfCanPlay(player.hand, topDiscard),
            async () => cardService.dealOneCard(gameId, player.id),
            async (cardResult) => {
                card = cardResult;
                const dataHistory = {
                    action: GAME_ACTIONS.DRAW_CARD,
                    details: {
                        color: card.color,
                        value: card.value,
                    },
                    turnNumber: game.currentTurnNumber,
                    gameId: game.id,
                    playerId: player.id
                };
                return gameHistoryService.create(dataHistory);
            }
        );
        return result.map(() => {
            return {
                message: `${player.name} drew a card from the deck.`,
                cardDrawn: `${card.color} ${card.value}`
            };
        });
    }

    const applyPenalty = async (gameId, nextPlayerId, cardValue) => {
        let cardsToDraw = 0;

        if (cardValue === ACTION_VALUES.DRAW_TWO) {
            cardsToDraw = 2;
        } else if (cardValue === SPECIAL_VALUES.WILD_DRAW_FOUR) {
            cardsToDraw = 4;
        }

        if (cardsToDraw === 0) {
            return Either.right();
        }

        return Either.chain(
            async () => playerService.getById(nextPlayerId),
            async (playerResult) => cardService.dealCards(gameId, [playerResult], cardsToDraw)
        );
    }

    const defineNextTurn = (currentIndex, totalPlayers, cardValue, currentDirection) => {
        const newDirection = (cardValue === ACTION_VALUES.REVERSE) 
            ? (currentDirection * -1) 
            : currentDirection;
        let steps = (cardValue === ACTION_VALUES.SKIP) ? 2 : 1;

        if (totalPlayers === 2 && cardValue === ACTION_VALUES.REVERSE) {
            steps = 2;
        }
        const move = steps * newDirection; 
        const nextPlayerIndex = ((currentIndex + move) % totalPlayers + totalPlayers) % totalPlayers
        return Either.right({
            nextIndex: nextPlayerIndex, 
            directionToSave: newDirection
        });
    }

    const passTurn = async (gameId, userId) => {
        let game;
        let player;
        let actionPerformed; 
        let nextPlayer;
        let nextTurn;

        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                return verifyGameStatus(game.status);
            },
            async () => findPlayerOnGame(game.players, userId),
            async (playerResult) => {
                player = playerResult;
                return verifyTurn(player, game.turnOrder, game.currentPlayerIndex);
            },
            async () => gameHistoryService.checkLastAction(player.id, game.currentTurnNumber),
            async (lastAction) => {
                actionPerformed = {
                    action: lastAction.action,
                    details: lastAction.details,
                }

                return defineNextTurn(
                    game.currentPlayerIndex, 
                    game.turnOrder.length,
                    actionPerformed.details.value,
                    game.turnDirection
                );
            },
            async (nextTurnResult) => {
                nextTurn = nextTurnResult;
                return getNextPlayer(nextTurn.nextIndex, game.turnOrder)
            },
            async (nextPlayerResult) => {
                nextPlayer = nextPlayerResult;
                const gameUpdateData = {
                    currentPlayerIndex: nextTurn.nextIndex,
                    currentPlayerId: nextPlayer.id,
                    currentTurnNumber: game.currentTurnNumber + 1,
                    turnDirection: nextTurn.directionToSave
                };

                return updateById(game.id, gameUpdateData);
            }
        );

        return result.map(() => ({
            message: "Turn passed successfully.",
            action: actionPerformed,
            nextPlayer: nextPlayer.name
        }));
    }
    
    const getNextPlayer = async (nextIndex, turnOrder) => {
        const nextPlayerId = turnOrder[nextIndex];
        return playerService.getById(nextPlayerId);
    }

    const sayUno = async (userId, gameId) => {
        let player;
        let game;
        const result = await Either.chain(
            async () => getGameWithPlayers(gameId),
            async (gameResult) => {
                game = gameResult;
                return findPlayerOnGame(gameResult.players, userId)
            },
            async (playerResult) => {
                player =  playerResult;
                return verifyTurn(playerResult, game.turnOrder, game.currentPlayerIndex)
            },
            async () => {
                return playerService.sayUno(player.id)
            }
        );
        return result.map(() => {
            return {
                message: `${player.name} said UNO successfully.`
            }
        })
    }

    const accusePlayer = async (challengerId, accusedPlayerId, gameId) => {
        let game;
        let accusedPlayer;
        const result = await Either.chain( 
            async () => playerService.getPlayerWithCards(accusedPlayerId),
            async (playerResult) => {
                accusedPlayer = playerResult;
                if (accusedPlayer.hand.length !== 1) {
                    return Either.left({
                        message: 'Accusation failed. The player does not have exactly 1 card.',
                        statusCode: 400
                    });
                }
                return getGameWithPlayers(gameId)
            },
            async (gameResult) => {
                game = gameResult
                if(accusedPlayer.saidOne){ 
                    return Either.left({
                        message: 'Error the player did say UNO, your accusation is invalid.',
                        statusCode: 400
                    });
                }
                return findPlayerOnGame(game.players, accusedPlayer.userId);
            },
            async (playerResult) => {
                if(challengerId === playerResult.userId){
                    return Either.left({
                        message: 'Error you cannot accuse yourself.',
                        statusCode: 400
                    });
                }
                return gameHistoryService.getLastPlayerAction(accusedPlayerId);
            },
            async(lastAction) => {
                const turnWhenSaidOne = lastAction ? lastAction.turnOrder : 1;
                const turnDifference = game.currentTurnNumber - turnWhenSaidOne;
                if(turnDifference > 1){
                    return Either.left({
                        message: 'Error more than one turn has passed, you can no longer accuse this player.',
                        statusCode: 400
                    });
                }
                return cardService.dealCards(gameId, [accusedPlayer], 2);
            },
            async () => defineNextTurn(
                game.currentPlayerIndex, 
                game.turnOrder.length,
                null, 
                game.turnDirection),
            async (nextTurnResult) => playerService.getById(game.turnOrder[nextTurnResult.nextIndex])
            );
        return result.map((nextPlayer) => {
            return {
                message: `Challenge successful. ${accusedPlayer.name} forgot to say UNO and draws 2 cards.`,
                nextPlayer: nextPlayer.name
            }
        })
    }

    const getGameDetails = async (gameId) => {
        let game;
        let currentPlayer;
        let topCard;
        let hands;
        let turnHistory;
        const result = await Either.chain(
            async () => getGameWithPlayersAndHands(gameId),
            async (gameResult) => {
                game = gameResult;
                hands = game.players.reduce((acc, player) => {
                    const cards = player.hand.map(card => 
                        card.color ? `${card.color} ${card.value}` : card.value
                    );
                    return {
                        ...acc,
                        [player.name]: cards
                    };
                }, {});
                return Either.right(game);
            },
            async () => cardService.getTopDeck(gameId),
            async (topResult) => {
                topCard = topResult;
                return playerService.getById(game.currentPlayerId)
            },
            async (currentPlayerResult) => {
                currentPlayer = currentPlayerResult;
                return gameHistoryService.getGameHistory(gameId);
            },
            async (gameHistory) => {
                turnHistory = gameHistory;
                return Either.right();
            } 
        );
        return result.map(() => {
            return {
                currentPlayer: currentPlayer.name,
                topCard: `${topCard.color} ${topCard.value}`,
                hands: hands,
                turnHistory: turnHistory
            }
        });
    }

    const getGameHistory = async (gameId) => {
        const result = await Either.chain(
            async () => gameHistoryService.getGameHistory(gameId)
        );
        return result.map((historyArray) => {
            return {
                history: historyArray.map(item => ({
                    action: item.action,
                    details: item.details,
                    turnNumber: item.turnNumber
                }))
            }
        })
    }
    
    const getHandOnPlayer = async (userId, gameId) => {
        const result = await Either.chain(
            async () => getGameWithPlayersAndHands(gameId),
            async (gameResult) => findPlayerOnGame(gameResult.players, userId)
        );
        return result.map((playerResult) => {
            return {
                player: playerResult.name,
                hand: playerResult.hand
            }
        })
    }
    return {
        getById, create, getGameWithPlayers, startGame, getCurrentAppointment,
        updateById, deleteById, addPlayer, quitGame, endGame, getTopDiscardCard,
        getPlayersScore, dealInitialCards, playCard, stealACard, sayUno, accusePlayer,
        passTurn, getGameDetails, getGameHistory, getHandOnPlayer
    }
}