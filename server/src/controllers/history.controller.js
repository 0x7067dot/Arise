import { Completion } from '../models/Completion.js';
import { HttpError } from '../utils/httpError.js';

/** GET /api/history?page=1&limit=20&type=daily|special */
export async function listHistory(req, res) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (req.query.type) {
    if (!['daily', 'special'].includes(req.query.type)) throw new HttpError(400, 'Invalid type');
    filter.type = req.query.type;
  }

  const [items, total] = await Promise.all([
    Completion.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Completion.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) || 1 });
}

/** GET /api/history/summary?days=14 — XP earned per day, for the history chart. */
export async function historySummary(req, res) {
  const days = Math.min(90, Math.max(1, parseInt(req.query.days, 10) || 14));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const rows = await Completion.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: '$dateKey', xp: { $sum: '$points' }, cleared: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', xp: 1, cleared: 1 } },
  ]);
  res.json(rows);
}
