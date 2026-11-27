import 'dotenv/config';

const required = ['MONGODB_URI', 'ADMIN_KEY'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(`[config] Missing required environment variables: ${missing.join(', ')}`);
  console.error('[config] Copy server/.env.example to server/.env and fill in the values.');
  process.exit(1);
}

export const env = {
  port: Number(process.env.PORT) || 5050,
  mongoUri: process.env.MONGODB_URI,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  adminKey: process.env.ADMIN_KEY,
  timezone: process.env.TIMEZONE || 'UTC',
};
