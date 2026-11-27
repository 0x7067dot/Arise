import { Task, TASK_TYPES } from '../models/Task.js';
import { Completion } from '../models/Completion.js';
import { Player } from '../models/Player.js';
import { levelFromXp, rankForLevel } from '../utils/leveling.js';
import { todayKey } from '../utils/date.js';
import { HttpError } from '../utils/httpError.js';
import { serializePlayer } from './player.controller.js';

/**
 * GET /api/tasks?type=daily|special
 * Active daily quests (with a `completedToday` flag) and open special quests.
 */
export async function listTasks(req, res) {
  const { type } = req.query;
  if (type && !TASK_TYPES.includes(type)) throw new HttpError(400, 'type must be daily or special');

  const wantDaily = !type || type === 'daily';
  const wantSpecial = !type || type === 'special';

  const [daily, special, todays] = await Promise.all([
    wantDaily ? Task.find({ type: 'daily', active: true }).sort({ points: -1, createdAt: 1 }).lean() : [],
    wantSpecial ? Task.find({ type: 'special', completed: false }).sort({ createdAt: -1 }).lean() : [],
    wantDaily ? Completion.find({ type: 'daily', dateKey: todayKey() }).select('task').lean() : [],
  ]);

  const doneToday = new Set(todays.map((c) => String(c.task)));
  res.json({
    daily: daily.map((t) => ({ ...t, completedToday: doneToday.has(String(t._id)) })),
    special,
  });
}

/** POST /api/tasks — players create special quests and choose their reward. */
export async function createTask(req, res) {
  const { title, description, points } = req.body;
  const task = await Task.create({ title, description, points, type: 'special' });
  res.status(201).json(task);
}

/** DELETE /api/tasks/:id — abandon an open special quest. */
export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, type: 'special', completed: false });
  if (!task) throw new HttpError(404, 'Special quest not found');
  res.status(204).end();
}

function nextStreak(player, today) {
  if (player.lastActiveDate === today) return player.streak;
  const yesterday = todayKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
  return player.lastActiveDate === yesterday ? player.streak + 1 : 1;
}

/**
 * POST /api/tasks/:id/complete
 * Clears a quest, records it in history and awards XP to the player.
 */
export async function completeTask(req, res) {
  const today = todayKey();
  let task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Quest not found');

  if (task.type === 'daily' && !task.active) throw new HttpError(400, 'This daily quest is inactive');

  if (task.type === 'special') {
    // Atomic claim so a double-click can't award XP twice
    task = await Task.findOneAndUpdate(
      { _id: task._id, completed: false },
      { completed: true, completedAt: new Date() },
      { returnDocument: 'after' },
    );
    if (!task) throw new HttpError(409, 'Quest already cleared');
  }

  const player = await Player.getSingleton();
  const levelBefore = levelFromXp(player.totalXp);
  const levelAfter = levelFromXp(player.totalXp + task.points);

  try {
    // The unique (task, dateKey) index rejects a second daily clear on the same day
    await Completion.create({
      task: task._id,
      title: task.title,
      type: task.type,
      points: task.points,
      dateKey: today,
      levelBefore,
      levelAfter,
    });
  } catch (err) {
    if (err?.code === 11000) throw new HttpError(409, 'Daily quest already cleared today');
    throw err;
  }

  const updated = await Player.findByIdAndUpdate(
    player._id,
    { $inc: { totalXp: task.points }, $set: { streak: nextStreak(player, today), lastActiveDate: today } },
    { returnDocument: 'after' },
  );

  res.json({
    task,
    reward: task.points,
    leveledUp: levelAfter > levelBefore,
    rankedUp: rankForLevel(levelAfter).rank !== rankForLevel(levelBefore).rank,
    levelBefore,
    levelAfter,
    player: await serializePlayer(updated),
  });
}
