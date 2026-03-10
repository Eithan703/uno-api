import IAPIMetricRepository from "../IAPIMetricRepository.js";

class APIMetricRepository extends IAPIMetricRepository {
  constructor(model) {
    super();
    this.model = model;
  }

  async findMetric(endpointAccess, requestMethod, statusCode) {
    return await this.model.findOne({
        where: {
            endpointAccess: endpointAccess,
            requestMethod: requestMethod,
            statusCode: statusCode
        }
    });
  };

  async create(data) { 
    return await this.model.create({
            endpointAccess: data.endpointAccess,
            requestMethod: data.requestMethod,
            statusCode: data.statusCode,
            requestCount: 1, 
            responseTime: data.responseTime,
            timestamp: new Date(),
            userId: data.userId || null 
        });
  }
  
  async updateById(data, id) {
    return await this.model.update(data, {
        where: { id: id } 
    });
  }
  
  async deleteById(id) { 
    return await this.model.destroy({
        where: { id: id }
    });
  } 

  async getAllMetrics() {
    return await this.model.findAll({
        order: [['requestCount', 'DESC']]
    });
}
}

export default APIMetricRepository;