const { z } = require('zod');

const createRoadmapSchema = z.object({
  goalTitle: z.string().trim().min(3, 'Goal title is required'),
  goalDescription: z.string().trim().optional().default(''),
  totalHours: z.number().int().positive('Total hours must be a positive number'),
  dailyLimitMinutes: z.number().int().positive('Daily limit must be a positive number'),
});

const updateRoadmapSchema = z.object({
  goalTitle: z.string().trim().min(3).optional(),
  goalDescription: z.string().trim().optional(),
  dailyLimitMinutes: z.number().int().positive().optional(),
  status: z.enum(['active', 'locked', 'completed', 'archived']).optional(),
  isLocked: z.boolean().optional(),
});

const createTaskSchema = z.object({
  roadmapId: z.string().min(1, 'Roadmap id is required'),
  title: z.string().trim().min(3, 'Task title is required'),
  description: z.string().trim().optional().default(''),
  durationMinutes: z.number().int().positive().max(60, 'Duration cannot exceed 60 minutes'),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
  milestone: z.string().trim().optional().default(''),
  resources: z.array(z.string()).optional().default([]),
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(3).optional(),
  description: z.string().trim().optional(),
  durationMinutes: z.number().int().positive().max(60).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  milestone: z.string().trim().optional(),
  resources: z.array(z.string()).optional(),
  status: z.enum(['pending', 'completed']).optional(),
});

module.exports = {
  createRoadmapSchema,
  updateRoadmapSchema,
  createTaskSchema,
  updateTaskSchema,
};
