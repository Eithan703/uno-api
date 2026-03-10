class IGameHistoryRepository {
  constructor() {
    if (this.constructor === IGameHistoryRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }
  create(data){
    throw new Error("The 'create()' method must be implemented."); 
  }
  getGameHistory(gameId) { 
    throw new Error("The 'getGameWithPlayers()' method must be implemented."); 
  }
  getPlayerActions(playerId) { 
    throw new Error("The 'getPlayerActions()' method must be implemented."); 
  }
}

export default IGameHistoryRepository;