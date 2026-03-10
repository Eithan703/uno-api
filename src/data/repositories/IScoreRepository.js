import IBaseRepository from "./IBaseRepository.js";

class IScoreRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === IScoreRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }
}

export default IScoreRepository;