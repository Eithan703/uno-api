import Card from './cardModel.js';
import Game from './gameModel.js';
import Player from './playerModel.js';
import User from './userModel.js';
import Score from './scoreModel.js';
import GameHistory from './gameHistoryModel.js'

Game.hasMany(Card, {
  foreignKey: 'gameId',
  as: 'cards', 
  onDelete: 'CASCADE'
});

Game.hasMany(Player, {
  foreignKey: 'gameId', 
  as: 'players',
  onDelete: 'CASCADE'
});

Game.hasMany(GameHistory, { 
  foreignKey: 'gameId', 
  as: 'history',
  onDelete: 'CASCADE' 
});

GameHistory.belongsTo(Game, { 
  foreignKey: 'gameId' 
});

GameHistory.belongsTo(Player, { 
  foreignKey: 'playerId' 
});

Card.belongsTo(Game, {
  foreignKey: 'gameId',
  as: 'game' 
});

Card.belongsTo(Player, { 
    foreignKey: 'playerId', 
    as: 'player' 
});

Player.belongsTo(Game, {
    foreignKey: 'gameId',
    as: 'game'
});

Player.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

Player.hasOne(Score, {
  foreignKey: 'playerId',
  as: 'score',
  onDelete: 'CASCADE', 
  hooks: true
});

Player.hasMany(Card, { 
    foreignKey: 'playerId', 
    as: 'hand' 
});

Player.hasMany(GameHistory, { 
  foreignKey: 'playerId', 
  as: 'actions' 
});

User.hasMany(Player, {
  foreignKey: 'userId',
  as: 'players'
});

Score.belongsTo(Player, {
  foreignKey: 'playerId',
  as: 'player'
});

export { Card, Game, User, Player, Score , GameHistory};