import { Task } from '../models/Task.js';
import { HttpError } from '../utils/httpError.js';

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

/** GET /api/admin/verify — lets the client check an admin key before showing the board. */
export function verify(req, res) {
  res.json({ ok: true });
}

/** GET /api/admin/daily — every daily quest, including paused ones. */
export async function listDaily(req, res) {
  const tasks = await Task.find({ type: 'daily' }).sort({ active: -1, points: -1 }).lean();
  res.json(tasks);
}

/** POST /api/admin/daily */
export async function createDaily(req, res) {
  const task = await Task.create({ ...pick(req.body, ['title', 'description', 'points']), type: 'daily' });
  res.status(201).json(task);
}

/** PATCH /api/admin/daily/:id — edit title, description, points, or pause/resume. */
export async function updateDaily(req, res) {
  const updates = pick(req.body, ['title', 'description', 'points', 'active']);
  const task = await Task.findOneAndUpdate({ _id: req.params.id, type: 'daily' }, updates, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!task) throw new HttpError(404, 'Daily quest not found');
  res.json(task);
}

/** DELETE /api/admin/daily/:id — history entries are kept. */
export async function deleteDaily(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, type: 'daily' });
  if (!task) throw new HttpError(404, 'Daily quest not found');
  res.status(204).end();
}
