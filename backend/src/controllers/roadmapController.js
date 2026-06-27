const roadmapService = require('../services/roadmapService');
const { sendSuccess, sendError } = require('../utils/response');

class RoadmapController {
  async createRoadmap(req, res) {
    try {
      const roadmap = await roadmapService.createRoadmap(req.user._id, req.body);
      return sendSuccess(res, 201, roadmap);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 400, error.message);
    }
  }

  async getRoadmaps(req, res) {
    try {
      const roadmaps = await roadmapService.getRoadmaps(req.user._id);
      return sendSuccess(res, 200, roadmaps);
    } catch (error) {
      return sendError(res, 400, error.message);
    }
  }

  async getRoadmap(req, res) {
    try {
      const roadmap = await roadmapService.getRoadmap(req.user._id, req.params.id);
      return sendSuccess(res, 200, roadmap);
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async updateRoadmap(req, res) {
    try {
      const roadmap = await roadmapService.updateRoadmap(req.user._id, req.params.id, req.body);
      return sendSuccess(res, 200, roadmap);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 404, error.message);
    }
  }

  async deleteRoadmap(req, res) {
    try {
      const roadmap = await roadmapService.deleteRoadmap(req.user._id, req.params.id);
      return sendSuccess(res, 200, roadmap);
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async getTasks(req, res) {
    try {
      const tasks = await roadmapService.getTasks(req.user._id, req.params.id);
      return sendSuccess(res, 200, tasks);
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async createTask(req, res) {
    try {
      const task = await roadmapService.createTask(req.user._id, req.body);
      return sendSuccess(res, 201, task);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 404, error.message);
    }
  }

  async updateTask(req, res) {
    try {
      const task = await roadmapService.updateTask(req.user._id, req.params.id, req.body);
      return sendSuccess(res, 200, task);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 404, error.message);
    }
  }

  async deleteTask(req, res) {
    try {
      const task = await roadmapService.deleteTask(req.user._id, req.params.id);
      return sendSuccess(res, 200, task);
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }
}

module.exports = new RoadmapController();
