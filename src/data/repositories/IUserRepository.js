import IBaseRepository from "./IBaseRepository.js";

class IUserRepository extends IBaseRepository{
  constructor() {
    super();
    if (this.constructor === IUserRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }

  findByUserName(id) { 
    throw new Error("The 'findByUserName()' method must be implemented."); 
  }
  setUserStatus(id) { 
    throw new Error("The 'setUserStatus()' method must be implemented."); 
  }
}

export default IUserRepository;