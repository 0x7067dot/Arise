import { env } from '../config/env.js';

/** Returns today's date as YYYY-MM-DD in the configured timezone. */
export function todayKey(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: env.timezone });
}
