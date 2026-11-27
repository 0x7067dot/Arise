import mongoose from 'mongoose';

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: errors[0], errors });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  // Connection dropped mid-request
  if (/^Mongo(ServerSelection|Network|NotConnected)Error$/.test(err?.name)) {
    console.error(`[db] ${req.method} ${req.originalUrl} failed: ${err.message}`);
    return res.status(503).json({ message: 'Database unavailable. Please try again in a moment.' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'Duplicate entry' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Internal server error' : err.message });
}
