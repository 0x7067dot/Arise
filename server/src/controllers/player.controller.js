import { Player } from '../models/Player.js';
import { Completion } from '../models/Completion.js';
import { progressFor } from '../utils/leveling.js';
import { todayKey } from '../utils/date.js';
import { HttpError } from '../utils/httpError.js';

export async function serializePlayer(player) {
  const today = todayKey();
  const [questsCleared, todayAgg] = await Promise.all([
    Completion.countDocuments(),
    Completion.aggregate([
      { $match: { dateKey: today } },
      { $group: { _id: null, xp: { $sum: '$points' }, count: { $sum: 1 } } },
    ]),
  ]);

  return {
    id: player._id,
    name: player.name,
    streak: player.streak,
    lastActiveDate: player.lastActiveDate,
    questsCleared,
    today: { xp: todayAgg[0]?.xp || 0, cleared: todayAgg[0]?.count || 0 },
    ...progressFor(player.totalXp),
  };
}

export async function getPlayer(req, res) {
  const player = await Player.getSingleton();
  res.json(await serializePlayer(player));
}

export async function updatePlayer(req, res) {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name) throw new HttpError(400, 'Name is required');

  const player = await Player.getSingleton();
  player.name = name;
  await player.save();
  res.json(await serializePlayer(player));
}
