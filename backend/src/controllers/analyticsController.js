const roadmapService = require('../services/roadmapService');
const taskRepository = require('../repositories/taskRepository');
const analyticsService = require('../services/analyticsService');
const { sendSuccess, sendError } = require('../utils/response');

class AnalyticsController {
  async getAnalytics(req, res) {
    try {
      const roadmap = await roadmapService.getRoadmap(req.user._id, req.params.id);
      const tasks = await taskRepository.findByRoadmap(roadmap._id);
      const analytics = analyticsService.calculateProgress(tasks, roadmap);
      return sendSuccess(res, 200, { roadmapId: roadmap._id, analytics });
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }
}

module.exports = new AnalyticsController();
