const Task = require('../models/Task');

class TaskRepository {
  async create(data) {
    return Task.create(data);
  }

  async insertMany(dataArray) {
    return Task.insertMany(dataArray);
  }

  async findByRoadmap(roadmapId) {
    return Task.find({ roadmapId }).sort({ orderIndex: 1, createdAt: 1 });
  }

  async findById(id) {
    return Task.findById(id);
  }

  async updateById(id, data) {
    return Task.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteById(id) {
    return Task.findByIdAndDelete(id);
  }

  async markManyCompleted(taskIds) {
    return Task.updateMany({ _id: { $in: taskIds } }, { status: 'completed', completedAt: new Date() });
  }

  async markOneCompleted(taskId) {
    return Task.findByIdAndUpdate(taskId, { status: 'completed', completedAt: new Date() }, { new: true });
  }

  // Find pending tasks scheduled for a specific date
  async findByDate(roadmapId, date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return Task.find({
      roadmapId,
      scheduledDate: { $gte: startOfDay, $lte: endOfDay },
    }).sort({ isRescheduled: -1, orderIndex: 1 });
  }

  // Find all overdue pending tasks (scheduledDate < today)
  async findOverdue(roadmapId) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return Task.find({
      roadmapId,
      status: 'pending',
      scheduledDate: { $lt: startOfToday, $ne: null },
    }).sort({ scheduledDate: 1, orderIndex: 1 });
  }

  // Bulk assign scheduledDate to many tasks
  async bulkUpdateSchedule(updates) {
    const ops = updates.map(({ taskId, scheduledDate }) => ({
      updateOne: {
        filter: { _id: taskId },
        update: { $set: { scheduledDate } },
      },
    }));
    if (ops.length > 0) {
      return Task.bulkWrite(ops);
    }
  }
}

module.exports = new TaskRepository();
