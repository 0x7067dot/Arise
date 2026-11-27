import crypto from 'node:crypto';
import { env } from '../config/env.js';

/** Guards admin routes: the request must carry the ADMIN_KEY in the `x-admin-key` header. */
export function adminAuth(req, res, next) {
  const provided = req.get('x-admin-key') || '';
  const expected = env.adminKey;

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  // timingSafeEqual avoids leaking how many characters matched
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: 'Invalid admin key' });
  }
  next();
}
