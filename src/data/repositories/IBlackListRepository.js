class IBlackListRepository {
  constructor() {
    if (this.constructor === IBlackListRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }

  invalidate(data) { 
    throw new Error("The 'invalidate()' method must be implemented."); 
  }
}

export default IBlackListRepository;