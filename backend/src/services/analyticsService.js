class AnalyticsService {
  calculateProgress(tasks, roadmap) {
    const completedTasks = tasks.filter((task) => task.status === 'completed');
    const pendingTasks = tasks.filter((task) => task.status !== 'completed');
    const completedMinutes = completedTasks.reduce((sum, task) => sum + task.durationMinutes, 0);
    const remainingMinutes = Math.max(0, roadmap.totalMinutes - completedMinutes);
    const completionPercentage = roadmap.totalMinutes > 0
      ? Math.round((completedMinutes / roadmap.totalMinutes) * 100)
      : 0;

    return {
      completedTasks: completedTasks.length,
      pendingTasks: pendingTasks.length,
      completedMinutes,
      remainingMinutes,
      completionPercentage,
      estimatedFinishDate: null,
      averageDailySpeed: roadmap.dailyLimitMinutes,
      expectedDelay: 0,
    };
  }
}

module.exports = new AnalyticsService();
