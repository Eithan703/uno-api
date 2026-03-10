import IBaseRepository from "./IBaseRepository.js";

class IAPIMetricRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === IAPIMetricRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }
}

export default IAPIMetricRepository;