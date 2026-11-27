import { Router } from 'express';
import playerRoutes from './player.routes.js';
import taskRoutes from './task.routes.js';
import adminRoutes from './admin.routes.js';
import historyRoutes from './history.routes.js';
import roadmapRoutes from './roadmap.routes.js';
import { requireDb } from '../middleware/requireDb.js';
import { isDbConnected } from '../config/db.js';

const router = Router();
router.get('/health', (req, res) =>
  res.json({ status: 'ok', database: isDbConnected() ? 'connected' : 'disconnected', uptime: process.uptime() }),
);

// Everything below needs the database
router.use(requireDb);
router.use('/player', playerRoutes);
router.use('/tasks', taskRoutes);
router.use('/admin', adminRoutes);
router.use('/history', historyRoutes);
router.use('/roadmap', roadmapRoutes);

export default router;
