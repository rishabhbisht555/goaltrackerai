const roadmapService = require('../services/roadmapService');
const taskRepository = require('../repositories/taskRepository');
const schedulerService = require('../services/schedulerService');
const { sendSuccess, sendError } = require('../utils/response');

class SchedulerController {
  async getSchedule(req, res) {
    try {
      const roadmap = await roadmapService.getRoadmap(req.user._id, req.params.id);

      // Step 1: Auto-reschedule any overdue pending tasks to today
      await schedulerService.rescheduleOverdueTasks(roadmap._id);

      // Step 2: Get today's tasks
      const todaysTasks = await schedulerService.getTodaysTasks(roadmap._id);

      // Step 3: Get full grouped schedule (for upcoming days preview)
      const groupedSchedule = await schedulerService.getGroupedSchedule(roadmap._id);

      // Step 4: Get today's date key
      const todayKey = new Date().toISOString().split('T')[0];

      return sendSuccess(res, 200, {
        roadmapId: roadmap._id,
        todayKey,
        todaysTasks,
        schedule: groupedSchedule,
      });
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async completeDay(req, res) {
    try {
      const roadmap = await roadmapService.getRoadmap(req.user._id, req.params.id);
      const { completedTaskIds = [] } = req.body || {};

      if (completedTaskIds.length > 0) {
        await taskRepository.markManyCompleted(completedTaskIds);
      }

      // Re-fetch today's tasks after completion
      const todaysTasks = await schedulerService.getTodaysTasks(roadmap._id);
      const allTasks = await taskRepository.findByRoadmap(roadmap._id);
      const completedCount = allTasks.filter((t) => t.status === 'completed').length;

      return sendSuccess(res, 200, {
        roadmapId: roadmap._id,
        todaysTasks,
        completedCount,
        totalCount: allTasks.length,
      });
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async completeTask(req, res) {
    try {
      const task = await taskRepository.findById(req.params.id);
      if (!task) {
        return sendError(res, 404, 'Task not found');
      }

      // Verify ownership
      await roadmapService.getRoadmap(req.user._id, task.roadmapId.toString());

      const updatedTask = await taskRepository.markOneCompleted(task._id);
      return sendSuccess(res, 200, updatedTask);
    } catch (error) {
      return sendError(res, 400, error.message);
    }
  }
}

module.exports = new SchedulerController();
