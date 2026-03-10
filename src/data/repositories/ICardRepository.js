import IBaseRepository from "./IBaseRepository.js";

class ICardRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === ICardRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }

  getTopDiscard(gameId) { 
    throw new Error("The 'getTopDiscard()' method must be implemented."); 
  }
  createMany(cardsData) { 
    throw new Error("The 'createMany()' method must be implemented."); 
  }
}

export default ICardRepository;