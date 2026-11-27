import mongoose from 'mongoose';

// Fail fast instead of queueing queries for 10s while the database is unreachable.
mongoose.set('bufferCommands', false);

const MAX_DELAY_MS = 30_000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const isDbConnected = () => mongoose.connection.readyState === 1;

/** Turns common Atlas connection errors into an actionable hint. */
function diagnose(err) {
  const msg = `${err?.message} ${err?.cause?.message ?? ''}`;

  if (err?.name === 'MongoParseError') {
    return {
      fatal: true,
      hint: 'MONGODB_URI is malformed. If your password contains special characters (@ : / ? # [ ] %), URL-encode them, e.g. "@" -> "%40".',
    };
  }
  if (/bad auth|authentication failed/i.test(msg)) {
    return {
      fatal: true,
      hint: 'Atlas rejected the username/password. Use a *database user* from Atlas -> Database Access (not your Atlas login), and check the password.',
    };
  }
  if (/ENOTFOUND|querySrv|ENODATA/i.test(msg)) {
    return { fatal: false, hint: 'Cluster host could not be resolved. Check your internet connection and the cluster host in MONGODB_URI.' };
  }
  if (/whitelist|IP|Server selection timed out|ETIMEDOUT|ECONNREFUSED/i.test(msg)) {
    return {
      fatal: false,
      hint: "Can't reach the cluster. Make sure your current IP is allowed in Atlas -> Network Access, and that the cluster isn't paused.",
    };
  }
  return { fatal: false, hint: null };
}

/**
 * Connects to MongoDB, retrying with exponential backoff on network problems.
 * Configuration problems (bad URI, bad credentials) won't fix themselves, so they stop the process.
 */
export async function connectDB(uri) {
  // Mongoose also emits these during a failed *initial* connect; only report them once we've been connected.
  let everConnected = false;
  mongoose.connection.on('connected', () => { everConnected = true; });
  mongoose.connection.on('disconnected', () => {
    if (everConnected) console.warn('[db] MongoDB disconnected — the driver will keep trying to reconnect');
  });
  mongoose.connection.on('reconnected', () => console.log('[db] MongoDB reconnected'));
  mongoose.connection.on('error', (err) => everConnected && console.error('[db] MongoDB error:', err.message));

  for (let attempt = 1; ; attempt += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
      console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
      return;
    } catch (err) {
      const { fatal, hint } = diagnose(err);
      console.error(`[db] Connection attempt ${attempt} failed: ${err.name}: ${err.message}`);
      if (hint) console.error(`[db] Hint: ${hint}`);
      if (fatal) throw err;

      const delay = Math.min(1000 * 2 ** (attempt - 1), MAX_DELAY_MS);
      console.error(`[db] Retrying in ${delay / 1000}s...`);
      await sleep(delay);
    }
  }
}
