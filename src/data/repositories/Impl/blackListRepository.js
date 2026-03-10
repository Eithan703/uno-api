import IBlackListRepository from '../IBlackListRepository.js';

class blackListRepository extends IBlackListRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async invalidate(token) {
    const newlyInvalidated = await this.model.create({
            token: token
            });
    return newlyInvalidated;
  }
}

export default blackListRepository;