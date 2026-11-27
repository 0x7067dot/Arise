import { Router } from 'express';
import playerRoutes from './player.routes.js';
import taskRoutes from './task.routes.js';
import adminRoutes from './admin.routes.js';
import historyRoutes from './history.routes.js';
import roadmapRoutes from './roadmap.routes.js';

const router = Router();
router.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
router.use('/player', playerRoutes);
router.use('/tasks', taskRoutes);
router.use('/admin', adminRoutes);
router.use('/history', historyRoutes);
router.use('/roadmap', roadmapRoutes);

export default router;
