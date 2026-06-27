const taskRepository = require('../repositories/taskRepository');

class SchedulerService {
  /**
   * Assigns real calendar scheduledDate to tasks, starting from startDate.
   * Groups pending tasks into days based on dailyLimitMinutes.
   * Persists scheduledDate to the database.
   * Returns a schedule object keyed by ISO date strings.
   */
  async buildSchedule(tasks, dailyLimitMinutes, startDate = new Date()) {
    const pendingTasks = [...tasks]
      .filter((task) => task.status !== 'completed')
      .sort((a, b) => a.orderIndex - b.orderIndex);

    const schedule = {};
    const updates = [];
    let currentDate = new Date(startDate);
    currentDate.setHours(0, 0, 0, 0);
    let currentMinutes = 0;

    pendingTasks.forEach((task) => {
      if (currentMinutes + task.durationMinutes > dailyLimitMinutes && currentMinutes > 0) {
        // Move to next day
        currentDate = new Date(currentDate);
        currentDate.setDate(currentDate.getDate() + 1);
        currentMinutes = 0;
      }

      const dateKey = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD

      if (!schedule[dateKey]) {
        schedule[dateKey] = [];
      }

      schedule[dateKey].push(task);
      updates.push({ taskId: task._id, scheduledDate: new Date(currentDate) });
      currentMinutes += task.durationMinutes;
    });

    // Persist scheduled dates to DB
    if (updates.length > 0) {
      await taskRepository.bulkUpdateSchedule(updates);
    }

    return schedule;
  }

  /**
   * Returns today's tasks for a roadmap (both pending and completed).
   */
  async getTodaysTasks(roadmapId) {
    return taskRepository.findByDate(roadmapId, new Date());
  }

  /**
   * Finds overdue pending tasks (scheduledDate < today) and reschedules them to today.
   * Marks them with isRescheduled=true and a note about the original missed date.
   */
  async rescheduleOverdueTasks(roadmapId) {
    const overdueTasks = await taskRepository.findOverdue(roadmapId);

    if (overdueTasks.length === 0) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const rescheduled = [];
    for (const task of overdueTasks) {
      const originalDate = task.scheduledDate;
      const formattedDate = originalDate.toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short',
      });

      await taskRepository.updateById(task._id, {
        scheduledDate: today,
        isRescheduled: true,
        originalDate: originalDate,
        rescheduleNote: `Missed on ${formattedDate} — rescheduled`,
      });

      task.scheduledDate = today;
      task.isRescheduled = true;
      task.originalDate = originalDate;
      task.rescheduleNote = `Missed on ${formattedDate} — rescheduled`;
      rescheduled.push(task);
    }

    return rescheduled;
  }

  /**
   * Returns a full grouped schedule for the roadmap (today + upcoming days).
   * Keyed by ISO date string (YYYY-MM-DD).
   */
  async getGroupedSchedule(roadmapId) {
    const tasks = await taskRepository.findByRoadmap(roadmapId);
    const grouped = {};

    tasks.forEach((task) => {
      if (!task.scheduledDate) return;
      const dateKey = new Date(task.scheduledDate).toISOString().split('T')[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(task);
    });

    // Sort each day: rescheduled tasks first, then by orderIndex
    Object.keys(grouped).forEach((key) => {
      grouped[key].sort((a, b) => {
        if (a.isRescheduled && !b.isRescheduled) return -1;
        if (!a.isRescheduled && b.isRescheduled) return 1;
        return a.orderIndex - b.orderIndex;
      });
    });

    return grouped;
  }
}

module.exports = new SchedulerService();
