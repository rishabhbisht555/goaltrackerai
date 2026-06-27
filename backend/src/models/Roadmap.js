const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    goalTitle: {
      type: String,
      required: true,
      trim: true,
    },
    goalDescription: {
      type: String,
      default: '',
      trim: true,
    },
    totalHours: {
      type: Number,
      required: true,
      min: 1,
    },
    totalMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    dailyLimitMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    estimatedCompletionDays: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['generating', 'ready', 'failed', 'active', 'locked', 'completed', 'archived'],
      default: 'generating',
    },
    totalTaskCount: {
      type: Number,
      default: 0,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Roadmap', roadmapSchema);
