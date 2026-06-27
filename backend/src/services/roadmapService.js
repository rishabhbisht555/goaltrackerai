const roadmapRepository = require('../repositories/roadmapRepository');
const taskRepository = require('../repositories/taskRepository');
const geminiService = require('./geminiService');
const { createRoadmapSchema, updateRoadmapSchema, createTaskSchema, updateTaskSchema } = require('../validators/roadmap.validator');

const schedulerService = require('./schedulerService');

class RoadmapService {
  async createRoadmap(userId, payload) {
    const parsed = createRoadmapSchema.parse(payload);
    const totalMinutes = parsed.totalHours * 60;
    
    // Step 3: Create Roadmap document. Status: Generating
    let roadmap = await roadmapRepository.create({
      userId,
      goalTitle: parsed.goalTitle,
      goalDescription: parsed.goalDescription,
      totalHours: parsed.totalHours,
      totalMinutes,
      dailyLimitMinutes: parsed.dailyLimitMinutes,
      status: 'generating',
    });

    try {
      // Step 6: Call Gemini
      const generatedTasks = await geminiService.generateRoadmap({
        goalTitle: parsed.goalTitle,
        goalDescription: parsed.goalDescription,
        totalHours: parsed.totalHours,
        dailyLimitMinutes: parsed.dailyLimitMinutes,
      });

      // Step 8: Insert tasks into MongoDB (Bulk Insert)
      let savedTasks = [];
      if (generatedTasks.length) {
        const taskPayloads = generatedTasks.map((task, index) => ({
          roadmapId: roadmap._id,
          orderIndex: task.orderIndex || index + 1,
          title: task.title,
          description: task.description || '',
          durationMinutes: Math.min(60, Math.max(1, task.durationMinutes || 20)),
          difficulty: task.difficulty || 'medium',
          milestone: task.milestone || '',
          resources: task.resources || [],
          status: 'pending',
        }));

        savedTasks = await taskRepository.insertMany(taskPayloads);
      }

      // Step 9: Update roadmap (Status: Ready, totalTaskCount, estimatedCompletionDays)
      const estimatedCompletionDays = Math.max(1, Math.ceil(totalMinutes / Math.max(parsed.dailyLimitMinutes, 1)));
      roadmap = await roadmapRepository.updateById(roadmap._id, {
        status: 'ready',
        totalTaskCount: savedTasks.length,
        estimatedCompletionDays,
      });

      // Step 10: Call Shift Engine — assign real calendar dates to each task
      const schedule = await schedulerService.buildSchedule(savedTasks, parsed.dailyLimitMinutes, new Date());

      // Step 11: Return response
      return {
        roadmap,
        schedule,
        analytics: {
          totalTaskCount: savedTasks.length,
          estimatedCompletionDays,
        }
      };

    } catch (error) {
      // If Gemini fails, update roadmap status to failed
      await roadmapRepository.updateById(roadmap._id, { status: 'failed' });
      throw error;
    }
  }

  async getRoadmaps(userId) {
    return roadmapRepository.findByUser(userId);
  }

  async getRoadmap(userId, roadmapId) {
    const roadmap = await roadmapRepository.findById(roadmapId);
    if (!roadmap || roadmap.userId.toString() !== userId.toString()) {
      throw new Error('Roadmap not found');
    }
    return roadmap;
  }

  async updateRoadmap(userId, roadmapId, payload) {
    const roadmap = await this.getRoadmap(userId, roadmapId);
    const parsed = updateRoadmapSchema.parse(payload);
    return roadmapRepository.updateById(roadmap._id, parsed);
  }

  async deleteRoadmap(userId, roadmapId) {
    const roadmap = await this.getRoadmap(userId, roadmapId);
    return roadmapRepository.deleteById(roadmap._id);
  }

  async getTasks(userId, roadmapId) {
    await this.getRoadmap(userId, roadmapId);
    return taskRepository.findByRoadmap(roadmapId);
  }

  async createTask(userId, payload) {
    const parsed = createTaskSchema.parse(payload);
    await this.getRoadmap(userId, parsed.roadmapId);
    return taskRepository.create(parsed);
  }

  async updateTask(userId, taskId, payload) {
    const parsed = updateTaskSchema.parse(payload);
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    const roadmap = await this.getRoadmap(userId, task.roadmapId.toString());
    if (!roadmap) {
      throw new Error('Roadmap not found');
    }

    return taskRepository.updateById(task._id, parsed);
  }

  async deleteTask(userId, taskId) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    await this.getRoadmap(userId, task.roadmapId.toString());
    return taskRepository.deleteById(task._id);
  }
}

module.exports = new RoadmapService();
