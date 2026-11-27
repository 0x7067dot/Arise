import { isDbConnected } from '../config/db.js';

/** Answers 503 straight away while the database is down, instead of letting queries hang or 500. */
export function requireDb(req, res, next) {
  if (isDbConnected()) return next();
  res.status(503).json({ message: 'Database unavailable. Please try again in a moment.' });
}
