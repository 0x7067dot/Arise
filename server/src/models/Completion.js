import mongoose from 'mongoose';

/**
 * A history entry: one row per time a quest is cleared.
 * Title/points are copied in so history stays accurate even if the
 * task is later edited or deleted.
 */
const completionSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['daily', 'special'], required: true },
    points: { type: Number, required: true },
    dateKey: { type: String, required: true }, // YYYY-MM-DD in the configured timezone
    levelBefore: { type: Number, required: true },
    levelAfter: { type: Number, required: true },
  },
  { timestamps: true },
);

// A daily quest can only be cleared once per day.
completionSchema.index(
  { task: 1, dateKey: 1 },
  { unique: true, partialFilterExpression: { type: 'daily' } },
);
completionSchema.index({ createdAt: -1 });

export const Completion = mongoose.model('Completion', completionSchema);
