import { Router } from 'express';
import { adminAuth } from '../middleware/adminAuth.js';
import { verify, listDaily, createDaily, updateDaily, deleteDaily } from '../controllers/admin.controller.js';

const router = Router();
router.use(adminAuth);
router.get('/verify', verify);
router.get('/daily', listDaily);
router.post('/daily', createDaily);
router.patch('/daily/:id', updateDaily);
router.delete('/daily/:id', deleteDaily);

export default router;
