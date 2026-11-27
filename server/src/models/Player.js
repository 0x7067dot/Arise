import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Hunter', trim: true, maxlength: 40 },
    totalXp: { type: Number, default: 0, min: 0 },
    // Consecutive days on which at least one quest was cleared
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: null }, // YYYY-MM-DD
  },
  { timestamps: true },
);

/** The app is single-player: fetch the one player document, creating it on first run. */
playerSchema.statics.getSingleton = async function getSingleton() {
  return this.findOneAndUpdate({}, {}, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
};

export const Player = mongoose.model('Player', playerSchema);
