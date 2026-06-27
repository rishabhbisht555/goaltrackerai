import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { roadmapsApi, tasksApi } from '../services/api';
import { ChunkyButton } from '../components/ChunkyButton';
import { ChunkyCard } from '../components/ChunkyCard';
import { Target, CheckCircle2, Circle, Clock, AlertTriangle, LogOut, ChevronDown, ChevronUp, Flame } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<any>(null);
  const [todaysTasks, setTodaysTasks] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<Record<string, any[]>>({});
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});

  const todayKey = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const roadmapsRes = await roadmapsApi.getAll();
      const roadmapsData = roadmapsRes.data.data;
      setRoadmaps(roadmapsData);

      if (roadmapsData.length > 0) {
        const first = roadmapsData[0];
        setActiveRoadmap(first);

        const [scheduleRes, analyticsRes] = await Promise.all([
          roadmapsApi.getSchedule(first._id),
          roadmapsApi.getAnalytics(first._id),
        ]);

        const schedData = scheduleRes.data.data;
        setTodaysTasks(schedData.todaysTasks || []);
        setSchedule(schedData.schedule || {});
        setAnalytics(analyticsRes.data.data.analytics || analyticsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    setCompletingTaskId(taskId);
    try {
      await tasksApi.completeTask(taskId);
      // Update local state immediately
      setTodaysTasks(prev =>
        prev.map(t => t._id === taskId ? { ...t, status: 'completed', completedAt: new Date().toISOString() } : t)
      );
      // Update analytics
      if (analytics) {
        setAnalytics((prev: any) => ({
          ...prev,
          completedTasks: (prev.completedTasks || 0) + 1,
          completionPercentage: Math.round(((prev.completedTasks || 0) + 1) / (prev.totalTasks || 1) * 100),
        }));
      }
    } catch (err) {
      console.error('Failed to complete task', err);
    } finally {
      setCompletingTaskId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const toggleDay = (dateKey: string) => {
    setExpandedDays(prev => ({ ...prev, [dateKey]: !prev[dateKey] }));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'hard': return '#FF5A5A';
      default: return '#999';
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  if (loading) {
    return (
      <div className="chunky-container flex justify-center items-center" style={{ minHeight: '100vh' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
          <Target size={64} style={{ color: 'var(--color-primary)' }} />
        </motion.div>
      </div>
    );
  }

  if (roadmaps.length === 0) {
    return (
      <div className="chunky-container flex flex-col items-center justify-center text-center" style={{ minHeight: '80vh' }}>
        <Target size={64} style={{ color: 'var(--color-primary)', marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>No Active Goals</h2>
        <p style={{ fontSize: '1.25rem', marginBottom: '2rem' }}>You haven't set any goals yet. Ready to start?</p>
        <ChunkyButton href="/create-roadmap" style={{ fontSize: '1.5rem' }}>Create Your First Roadmap</ChunkyButton>
        <button onClick={handleLogout} style={{ marginTop: '2rem', background: 'transparent', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>Log Out</button>
      </div>
    );
  }

  const completedToday = todaysTasks.filter(t => t.status === 'completed').length;
  const totalToday = todaysTasks.length;
  const upcomingDays = Object.keys(schedule)
    .filter(key => key > todayKey)
    .sort()
    .slice(0, 5);

  return (
    <div className="chunky-container">
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1.5rem', marginBottom: '2rem', borderBottom: '4px solid var(--color-border)' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>GoalOS</h1>
          <p style={{ fontSize: '1rem', color: '#666' }}>
            {formatDate(todayKey)} — {completedToday}/{totalToday} tasks done today
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <ChunkyButton href="/create-roadmap">+ New Goal</ChunkyButton>
          <button onClick={handleLogout} className="flex items-center gap-2" style={{ background: 'transparent', border: '3px solid var(--color-border)', borderRadius: '8px', padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 'bold' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem' }}>
        {/* Main Content */}
        <div>
          {/* Active Goal Title */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.75rem' }}>
              <Flame size={24} style={{ color: '#FF5A5A', display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
              {activeRoadmap.goalTitle}
            </h2>
          </div>

          {/* Today's Mission */}
          <ChunkyCard variant="yellow" style={{ marginBottom: '2rem', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.5rem' }}>🎯 Today's Mission</h3>
              <span style={{ fontSize: '1.125rem', fontWeight: 'bold', background: '#fff', padding: '0.25rem 0.75rem', borderRadius: '8px', border: '3px solid #000' }}>
                {completedToday}/{totalToday}
              </span>
            </div>

            {totalToday === 0 ? (
              <p style={{ fontSize: '1.125rem' }}>🎉 No tasks scheduled for today. You're all caught up!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <AnimatePresence>
                  {todaysTasks.map((task: any) => {
                    const isCompleted = task.status === 'completed';
                    const isCompleting = completingTaskId === task._id;

                    return (
                      <motion.div
                        key={task._id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          backgroundColor: isCompleted ? '#E8F5E9' : '#fff',
                          padding: '1rem 1.25rem',
                          border: `3px solid ${isCompleted ? '#4CAF50' : '#1A1A1A'}`,
                          borderRadius: '12px',
                          cursor: isCompleted ? 'default' : 'pointer',
                          opacity: isCompleting ? 0.6 : 1,
                          transition: 'all 0.2s',
                        }}
                        onClick={() => !isCompleted && !isCompleting && handleCompleteTask(task._id)}
                        whileHover={!isCompleted ? { scale: 1.01 } : {}}
                        whileTap={!isCompleted ? { scale: 0.99 } : {}}
                      >
                        {/* Checkbox */}
                        <div style={{ marginTop: '2px', flexShrink: 0 }}>
                          {isCompleted ? (
                            <CheckCircle2 size={24} color="#4CAF50" fill="#E8F5E9" />
                          ) : (
                            <Circle size={24} color="#1A1A1A" />
                          )}
                        </div>

                        {/* Task Content */}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <span style={{
                              fontSize: '1.125rem',
                              fontWeight: 'bold',
                              textDecoration: isCompleted ? 'line-through' : 'none',
                              color: isCompleted ? '#888' : '#1A1A1A',
                            }}>
                              {task.title}
                            </span>

                            {/* Difficulty Badge */}
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              padding: '0.15rem 0.5rem',
                              borderRadius: '4px',
                              backgroundColor: getDifficultyColor(task.difficulty),
                              color: '#fff',
                              textTransform: 'uppercase',
                            }}>
                              {task.difficulty}
                            </span>
                          </div>

                          {task.description && (
                            <p style={{ fontSize: '0.875rem', color: '#666', margin: '0.25rem 0 0 0' }}>
                              {task.description}
                            </p>
                          )}

                          {/* Rescheduled Warning */}
                          {task.isRescheduled && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              marginTop: '0.5rem',
                              padding: '0.35rem 0.75rem',
                              background: '#FFF3E0',
                              border: '2px solid #FF9800',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              color: '#E65100',
                            }}>
                              <AlertTriangle size={14} />
                              {task.rescheduleNote || 'Rescheduled from a previous day'}
                            </div>
                          )}

                          {/* Duration */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                            <Clock size={14} />
                            {task.durationMinutes} mins
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </ChunkyCard>

          {/* Upcoming Days */}
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>📅 Upcoming Days</h3>
          {upcomingDays.length === 0 ? (
            <p style={{ color: '#666' }}>No upcoming tasks scheduled.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {upcomingDays.map((dateKey) => {
                const dayTasks = schedule[dateKey] || [];
                const isExpanded = expandedDays[dateKey];
                const pendingCount = dayTasks.filter((t: any) => t.status === 'pending').length;

                return (
                  <ChunkyCard key={dateKey} variant="white" style={{ padding: '1rem 1.25rem', cursor: 'pointer' }} onClick={() => toggleDay(dateKey)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontSize: '1.125rem', margin: 0 }}>{formatDate(dateKey)}</h4>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#666' }}>
                          {pendingCount} task{pendingCount !== 1 ? 's' : ''} scheduled
                        </p>
                      </div>
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>

                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                      >
                        {dayTasks.map((task: any) => (
                          <div key={task._id} style={{
                            padding: '0.75rem',
                            background: '#FAFAFA',
                            borderRadius: '8px',
                            border: '2px solid #eee',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}>
                            <span style={{ fontWeight: 'bold' }}>{task.title}</span>
                            <span style={{ fontSize: '0.8rem', color: '#999' }}>{task.durationMinutes}m</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </ChunkyCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          {/* Progress Ring */}
          <ChunkyCard variant="white" style={{ marginBottom: '1rem', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', textAlign: 'center' }}>Progress</h3>
            <div className="flex justify-center items-center" style={{ padding: '1rem 0' }}>
              <div style={{
                width: '130px',
                height: '130px',
                borderRadius: '50%',
                border: '16px solid var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 'bold',
                boxShadow: '4px 4px 0px #000',
              }}>
                {analytics?.completionPercentage || 0}%
              </div>
            </div>
            <p className="text-center" style={{ fontWeight: 'bold', marginTop: '0.75rem' }}>
              {analytics?.completedTasks || 0} / {analytics?.totalTasks || activeRoadmap.totalTaskCount || 0} Tasks Done
            </p>
          </ChunkyCard>

          {/* Goal Details */}
          <ChunkyCard variant="white" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Goal Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <p><strong>Total Hours:</strong> {activeRoadmap.totalHours}h</p>
              <p><strong>Daily Limit:</strong> {activeRoadmap.dailyLimitMinutes}m</p>
              <p><strong>Est. Days:</strong> {activeRoadmap.estimatedCompletionDays}</p>
              <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize', color: activeRoadmap.status === 'ready' ? '#4CAF50' : '#FF9800' }}>{activeRoadmap.status}</span></p>
            </div>
          </ChunkyCard>
        </div>
      </div>
    </div>
  );
};
