const Roadmap = require('../models/Roadmap');
const Task = require('../models/Task');

class RoadmapRepository {
  async create(data) {
    return Roadmap.create(data);
  }

  async findByUser(userId) {
    return Roadmap.find({ userId }).sort({ createdAt: -1 });
  }

  async findById(id) {
    return Roadmap.findById(id);
  }

  async updateById(id, data) {
    return Roadmap.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteById(id) {
    await Task.deleteMany({ roadmapId: id });
    return Roadmap.findByIdAndDelete(id);
  }
}

module.exports = new RoadmapRepository();
