import IBaseRepository from "./IBaseRepository.js";

class IPlayerRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === IPlayerRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }

  getByUserId(id) { 
    throw new Error("The 'getByUserId()' method must be implemented."); 
  }
  getPlayerWithScore(id) { 
    throw new Error("The 'getPlayerWithScore()' method must be implemented."); 
  }
}

export default IPlayerRepository;