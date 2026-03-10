class IBaseRepository {
  constructor() {
    if (this.constructor === IBaseRepository) {
      throw new Error("You cannot instantiate an interface directly.");
    }
  }

  getById(id) { 
    throw new Error("The 'getById()' method must be implemented."); 
  }
  create(data) { 
    throw new Error("The 'create()' method must be implemented."); 
  }
  updateById(data, id) {
    throw new Error("The 'update()' method must be implemented."); 
  }
  deleteById(id) { 
    throw new Error("The 'delete()' method must be implemented."); 
  }
}

export default IBaseRepository;