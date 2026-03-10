import IUserRepository from '../IUserRepository.js';

class UserRepository extends IUserRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async getById(id) {
    return await this.model.findByPk(id);
  }

  async findByUserName(userName){
    return await this.model.findOne({
        where: {
            username: userName
        }
    });
  }

  async setUserStatus(id, status){
    return await this.model.update(
        { status: status },     
        { where: { id: id } });
  }

  async create(data) {
    const newUser = await this.model.create({
            username: data.username,
            age: data.age,
            email: data.email,
            password: data.password,
        });
    return newUser;
  }

  async updateById(data, ID) {
    return await this.model.update(data, {
        where: { id: ID } 
    });
  }

  async deleteById(id) {
    return await this.model.destroy({
        where: { id: id }
    });
  }
}

export default UserRepository;