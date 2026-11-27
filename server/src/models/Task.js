import mongoose from 'mongoose';

export const TASK_TYPES = ['daily', 'special'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    type: { type: String, enum: TASK_TYPES, required: true },
    points: {
      type: Number,
      required: [true, 'Points are required'],
      min: [1, 'Points must be at least 1'],
      max: [10000, 'Points cannot exceed 10000'],
    },
    // Daily quests can be paused from the admin board without deleting them
    active: { type: Boolean, default: true },
    // Special quests are one-off: once cleared they are marked completed
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

taskSchema.index({ type: 1, active: 1, completed: 1 });

export const Task = mongoose.model('Task', taskSchema);
