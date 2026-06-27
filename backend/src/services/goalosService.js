const Roadmap = require('../models/Roadmap');
const Task = require('../models/Task');
const schedulerService = require('./schedulerService');
const analyticsService = require('./analyticsService');

class GoalOSService {
  async createRoadmapWithTasks({ userId, goalTitle, goalDescription, totalHours, dailyLimitMinutes }) {
    const totalMinutes = totalHours * 60;
    const roadmap = await Roadmap.create({
      userId,
      goalTitle,
      goalDescription,
      totalHours,
      totalMinutes,
      dailyLimitMinutes,
      estimatedCompletionDays: Math.max(1, Math.ceil(totalMinutes / dailyLimitMinutes)),
    });

    const tasks = Array.from({ length: Math.max(4, Math.ceil(totalHours * 2)) }, (_, index) => ({
      roadmapId: roadmap._id,
      orderIndex: index + 1,
      title: `${goalTitle} step ${index + 1}`,
      description: `${goalDescription || 'Create measurable progress'} — step ${index + 1}`,
      durationMinutes: Math.min(60, Math.max(20, Math.floor(dailyLimitMinutes / 2))),
      difficulty: index % 2 === 0 ? 'easy' : 'medium',
      milestone: `Milestone ${index + 1}`,
      resources: ['GoalOS generated task'],
    }));

    await Task.insertMany(tasks);

    return { roadmap, tasks };
  }

  async getSchedule(roadmapId) {
    const tasks = await Task.find({ roadmapId }).sort({ orderIndex: 1 });
    const roadmap = await Roadmap.findById(roadmapId);
    return schedulerService.buildSchedule(tasks, roadmap?.dailyLimitMinutes || 120);
  }

  async getAnalytics(roadmapId) {
    const tasks = await Task.find({ roadmapId }).sort({ orderIndex: 1 });
    const roadmap = await Roadmap.findById(roadmapId);
    return analyticsService.calculateProgress(tasks, roadmap);
  }
}

module.exports = new GoalOSService();
