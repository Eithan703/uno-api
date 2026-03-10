import IBaseRepository from "./IBaseRepository.js";

class IGameRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === IGameRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }
  getGameWithPlayers(gameId) { 
    throw new Error("The 'getGameWithPlayers()' method must be implemented."); 
  }
}

export default IGameRepository;